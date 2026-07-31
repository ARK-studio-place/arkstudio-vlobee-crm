"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  loginSchema,
  orderStatusSchema,
  productSchema,
} from "@/lib/validators";
import { clearSessionCookie, signAdminSession, adminCookieName } from "@/lib/auth";
import { slugify } from "@/lib/slug";

function parseProductForm(formData: FormData) {
  const specsText = String(formData.get("specsText") || "");
  let specs = {};
  if (specsText.trim()) {
    try {
      specs = JSON.parse(specsText);
    } catch {
      specs = {};
    }
  }

  const images = String(formData.get("imagesText") || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    name: String(formData.get("name") || ""),
    slug: slugify(String(formData.get("slug") || formData.get("name") || "")),
    brand: String(formData.get("brand") || ""),
    model: String(formData.get("model") || ""),
    ram: String(formData.get("ram") || ""),
    storage: String(formData.get("storage") || ""),
    color: String(formData.get("color") || ""),
    price: Number(formData.get("price") || 0),
    compareAtPrice: formData.get("compareAtPrice")
      ? Number(formData.get("compareAtPrice"))
      : null,
    stock: Number(formData.get("stock") || 0),
    description: String(formData.get("description") || ""),
    specsText,
    imagesText: images.join("\n"),
    specs,
    images,
    isFeatured: formData.get("isFeatured") === "on",
  };
}

export async function loginAction(formData: FormData) {
  const input = {
    email: String(formData.get("email") || ""),
    password: String(formData.get("password") || ""),
  };

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    redirect("/admin/login?error=Invalid%20credentials");
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || user.role !== "ADMIN") {
    redirect("/admin/login?error=Invalid%20credentials");
  }

  const matched = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!matched) {
    redirect("/admin/login?error=Invalid%20credentials");
  }

  const token = await signAdminSession({ userId: user.id, role: "ADMIN", email: user.email });
  (await cookies()).set(adminCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 2,
  });

  redirect("/admin");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function createProductAction(formData: FormData) {
  const parsed = parseProductForm(formData);
  const validated = productSchema.safeParse(parsed);

  if (!validated.success) {
    redirect("/admin/products/new?error=Invalid%20product%20data");
  }

  await db.product.create({
    data: {
      name: validated.data.name,
      slug: validated.data.slug,
      brand: validated.data.brand,
      model: validated.data.model,
      ram: validated.data.ram || null,
      storage: validated.data.storage || null,
      color: validated.data.color || null,
      price: validated.data.price,
      compareAtPrice: validated.data.compareAtPrice || null,
      stock: validated.data.stock,
      description: validated.data.description,
      specs: parsed.specs,
      isFeatured: !!validated.data.isFeatured,
      images: {
        create: parsed.images.map((url, index) => ({ url, sortOrder: index })),
      },
    },
  });

  revalidatePath("/products");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProductAction(formData: FormData) {
  const id = Number(formData.get("id") || 0);
  if (!id) {
    redirect("/admin/products?error=Missing%20product");
  }

  const parsed = parseProductForm(formData);
  const validated = productSchema.safeParse(parsed);
  if (!validated.success) {
    redirect(`/admin/products/${id}/edit?error=Invalid%20product%20data`);
  }

  await db.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name: validated.data.name,
        slug: validated.data.slug,
        brand: validated.data.brand,
        model: validated.data.model,
        ram: validated.data.ram || null,
        storage: validated.data.storage || null,
        color: validated.data.color || null,
        price: validated.data.price,
        compareAtPrice: validated.data.compareAtPrice || null,
        stock: validated.data.stock,
        description: validated.data.description,
        specs: parsed.specs,
        isFeatured: !!validated.data.isFeatured,
      },
    });

    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productImage.createMany({
      data: parsed.images.map((url, index) => ({ productId: id, url, sortOrder: index })),
    });
  });

  revalidatePath("/products");
  revalidatePath(`/products/${validated.data.slug}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductAction(formData: FormData) {
  const id = Number(formData.get("id") || 0);
  if (!id) {
    redirect("/admin/products?error=Missing%20product");
  }

  await db.product.delete({ where: { id } });
  revalidatePath("/products");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateOrderStatusAction(formData: FormData) {
  const id = Number(formData.get("id") || 0);
  const status = String(formData.get("status") || "");

  const parsedStatus = orderStatusSchema.safeParse(status);
  if (!id || !parsedStatus.success) {
    redirect("/admin/orders?error=Invalid%20status");
  }

  await db.order.update({
    where: { id },
    data: { status: parsedStatus.data },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}`);
}
