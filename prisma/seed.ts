import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@vlobee.com" },
    update: {
      name: "Store Admin",
      passwordHash: adminPassword,
    },
    create: {
      name: "Store Admin",
      email: "admin@vlobee.com",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const products = [
    {
      name: "Samsung Galaxy S24",
      slug: "samsung-galaxy-s24",
      brand: "Samsung",
      model: "Galaxy S24",
      ram: "8GB",
      storage: "256GB",
      color: "Onyx Black",
      price: 74999,
      compareAtPrice: 79999,
      stock: 12,
      description: "Compact flagship phone with powerful camera and AMOLED display.",
      specs: {
        chipset: "Exynos 2400",
        battery: "4000mAh",
        display: "6.2-inch Dynamic AMOLED 2X",
        camera: "50MP + 12MP + 10MP",
      },
      images: [
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=1200",
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1200",
      ],
      isFeatured: true,
    },
    {
      name: "iPhone 15",
      slug: "iphone-15",
      brand: "Apple",
      model: "iPhone 15",
      ram: "6GB",
      storage: "128GB",
      color: "Blue",
      price: 79900,
      compareAtPrice: 84900,
      stock: 8,
      description: "A16-powered iPhone with advanced camera and all-day battery life.",
      specs: {
        chipset: "Apple A16 Bionic",
        battery: "3349mAh",
        display: "6.1-inch Super Retina XDR",
        camera: "48MP + 12MP",
      },
      images: [
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200",
      ],
      isFeatured: true,
    },
    {
      name: "OnePlus 12R",
      slug: "oneplus-12r",
      brand: "OnePlus",
      model: "12R",
      ram: "8GB",
      storage: "256GB",
      color: "Cool Blue",
      price: 39999,
      compareAtPrice: 42999,
      stock: 15,
      description: "Performance focused smartphone with smooth display and fast charging.",
      specs: {
        chipset: "Snapdragon 8 Gen 2",
        battery: "5500mAh",
        display: "6.78-inch AMOLED 120Hz",
        camera: "50MP + 8MP + 2MP",
      },
      images: [
        "https://images.unsplash.com/photo-1678911820864-e1f85f6d2f4f?w=1200",
      ],
      isFeatured: false,
    },
  ];

  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        ...product,
        images: undefined,
      },
      create: {
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        model: product.model,
        ram: product.ram,
        storage: product.storage,
        color: product.color,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock: product.stock,
        description: product.description,
        specs: product.specs,
        isFeatured: product.isFeatured,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: created.id } });
    await prisma.productImage.createMany({
      data: product.images.map((url, index) => ({
        productId: created.id,
        url,
        sortOrder: index,
      })),
    });
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
