import Link from "next/link";
import { db } from "@/lib/db";

export default async function Home() {
  const featured = await db.product.findMany({
    where: { isFeatured: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    take: 6,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 p-6 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-200">Mobile First Store</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-4xl">Find your next smartphone</h1>
        <p className="mt-2 max-w-xl text-sm text-slate-200 sm:text-base">
          Discover top brands, compare specs, and place your order online with cash on delivery.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-flex rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-900"
        >
          Shop now
        </Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Featured phones</h2>
          <Link className="text-sm font-medium text-slate-700" href="/products">
            View all
          </Link>
        </div>

        {featured.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">
            No featured products available.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={product.images[0]?.url || "https://placehold.co/600x400"}
                  alt={product.name}
                  className="h-36 w-full object-cover"
                />
                <div className="space-y-1 p-3">
                  <p className="text-xs text-slate-500">{product.brand}</p>
                  <h3 className="line-clamp-2 text-sm font-semibold">{product.name}</h3>
                  <p className="text-sm font-bold">₹{product.price.toLocaleString("en-IN")}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
