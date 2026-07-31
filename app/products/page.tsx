import Link from "next/link";
import { db } from "@/lib/db";

type ProductPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductsPage({ searchParams }: ProductPageProps) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const brand = typeof params.brand === "string" ? params.brand : "";
  const min = Number(typeof params.min === "string" ? params.min : "");
  const max = Number(typeof params.max === "string" ? params.max : "");
  const sort = typeof params.sort === "string" ? params.sort : "newest";

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { model: { contains: q } },
            { brand: { contains: q } },
          ],
        }
      : {}),
    ...(brand ? { brand } : {}),
    ...(Number.isFinite(min) || Number.isFinite(max)
      ? {
          price: {
            ...(Number.isFinite(min) ? { gte: min } : {}),
            ...(Number.isFinite(max) ? { lte: max } : {}),
          },
        }
      : {}),
  };

  const orderBy =
    sort === "price-asc"
      ? { price: "asc" as const }
      : sort === "price-desc"
        ? { price: "desc" as const }
        : { createdAt: "desc" as const };

  const [products, brands] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
    }),
    db.product.findMany({
      distinct: ["brand"],
      select: { brand: true },
      orderBy: { brand: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Shop mobiles</h1>

      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-5">
        <input name="q" placeholder="Search name/model/brand" defaultValue={q} className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <select name="brand" defaultValue={brand} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="">All brands</option>
          {brands.map((item) => (
            <option key={item.brand} value={item.brand}>
              {item.brand}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={sort} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Apply</button>
        <input name="min" type="number" min={0} placeholder="Min price" defaultValue={Number.isFinite(min) ? min : ""} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="max" type="number" min={0} placeholder="Max price" defaultValue={Number.isFinite(max) ? max : ""} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </form>

      {products.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">No products matched your filters.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <Link key={product.id} href={`/products/${product.slug}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img src={product.images[0]?.url || "https://placehold.co/600x400"} alt={product.name} className="h-36 w-full object-cover" />
              <div className="space-y-1 p-3">
                <p className="text-xs text-slate-500">{product.brand}</p>
                <h2 className="line-clamp-2 text-sm font-semibold">{product.name}</h2>
                <p className="text-sm font-bold">₹{product.price.toLocaleString("en-IN")}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
