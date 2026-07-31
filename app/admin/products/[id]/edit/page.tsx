import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { updateProductAction } from "../../../actions";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const { id } = await params;
  const parsedId = Number(id);
  const paramMap = await searchParams;
  const error = typeof paramMap.error === "string" ? paramMap.error : "";

  const product = await db.product.findUnique({
    where: { id: parsedId },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!product) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit product</h1>
      <form action={updateProductAction} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={product.id} />
        <input name="name" required defaultValue={product.name} placeholder="Product name" className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <input name="slug" defaultValue={product.slug} placeholder="Slug" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="brand" required defaultValue={product.brand} placeholder="Brand" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="model" required defaultValue={product.model} placeholder="Model" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="ram" defaultValue={product.ram || ""} placeholder="RAM" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="storage" defaultValue={product.storage || ""} placeholder="Storage" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="color" defaultValue={product.color || ""} placeholder="Color" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="price" type="number" min={1} required defaultValue={product.price} placeholder="Price" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="compareAtPrice" type="number" min={0} defaultValue={product.compareAtPrice || ""} placeholder="Original price" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="stock" type="number" min={0} required defaultValue={product.stock} placeholder="Stock" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <textarea name="description" required defaultValue={product.description} placeholder="Description" className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <textarea
          name="specsText"
          defaultValue={JSON.stringify(product.specs || {}, null, 2)}
          placeholder='Specs JSON e.g. {"chipset":"Snapdragon"}'
          className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <textarea
          name="imagesText"
          required
          defaultValue={product.images.map((image) => image.url).join("\n")}
          placeholder="Image URLs (one per line)"
          className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <label className="flex items-center gap-2 text-sm">
          <input name="isFeatured" type="checkbox" defaultChecked={product.isFeatured} /> Featured product
        </label>
        {error ? <p className="text-sm text-red-600 sm:col-span-2">{error}</p> : null}
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white sm:col-span-2">Update product</button>
      </form>
    </div>
  );
}
