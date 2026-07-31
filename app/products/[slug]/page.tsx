import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AddToCartButton } from "@/app/components/add-to-cart-button";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!product) notFound();

  const specs = typeof product.specs === "object" && product.specs ? (product.specs as Record<string, string>) : {};

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <img src={product.images[0]?.url || "https://placehold.co/900x700"} alt={product.name} className="h-72 w-full rounded-xl border border-slate-200 object-cover sm:h-96" />
        <div className="grid grid-cols-4 gap-2">
          {product.images.map((image) => (
            <img key={image.id} src={image.url} alt={product.name} className="h-16 w-full rounded-md border border-slate-200 object-cover" />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-slate-500">{product.brand}</p>
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-2xl font-bold text-slate-900">₹{product.price.toLocaleString("en-IN")}</p>
        {product.compareAtPrice ? (
          <p className="text-sm text-slate-500 line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</p>
        ) : null}
        <p className="text-sm text-slate-700">{product.description}</p>

        <div className="rounded-lg border border-slate-200 p-3">
          <h2 className="mb-2 text-sm font-semibold">Specifications</h2>
          <ul className="space-y-1 text-sm text-slate-700">
            <li>RAM: {product.ram || "-"}</li>
            <li>Storage: {product.storage || "-"}</li>
            <li>Color: {product.color || "-"}</li>
            <li>Chipset: {specs.chipset || "-"}</li>
            <li>Battery: {specs.battery || "-"}</li>
            <li>Display: {specs.display || "-"}</li>
            <li>Camera: {specs.camera || "-"}</li>
          </ul>
        </div>

        <p className="text-sm text-slate-600">Stock: {product.stock}</p>
        <AddToCartButton productId={product.id} stock={product.stock} />
      </div>
    </div>
  );
}
