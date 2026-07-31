import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { deleteProductAction } from "../actions";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link href="/admin/products/new" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">No products yet.</p>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <img src={product.images[0]?.url || "https://placehold.co/100x100"} alt={product.name} className="h-14 w-14 rounded-md object-cover" />
              <div className="flex-1">
                <p className="font-semibold">{product.name}</p>
                <p className="text-sm text-slate-600">₹{product.price.toLocaleString("en-IN")} • Stock {product.stock}</p>
              </div>
              <Link href={`/admin/products/${product.id}/edit`} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">Edit</Link>
              <form action={deleteProductAction}>
                <input type="hidden" name="id" value={product.id} />
                <button className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600">Delete</button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
