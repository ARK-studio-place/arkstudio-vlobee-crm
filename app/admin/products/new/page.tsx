import { requireAdmin } from "@/lib/auth";
import { createProductAction } from "../../actions";

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Add product</h1>
      <form action={createProductAction} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <input name="name" required placeholder="Product name" className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <input name="slug" placeholder="Slug (optional)" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="brand" required placeholder="Brand" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="model" required placeholder="Model" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="ram" placeholder="RAM" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="storage" placeholder="Storage" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="color" placeholder="Color" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="price" type="number" min={1} required placeholder="Price" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="compareAtPrice" type="number" min={0} placeholder="Original price" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="stock" type="number" min={0} required placeholder="Stock" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <textarea name="description" required placeholder="Description" className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <textarea name="specsText" placeholder='Specs JSON e.g. {"chipset":"Snapdragon"}' className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <textarea name="imagesText" required placeholder="Image URLs (one per line)" className="min-h-24 rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
        <label className="flex items-center gap-2 text-sm">
          <input name="isFeatured" type="checkbox" /> Featured product
        </label>
        {error ? <p className="text-sm text-red-600 sm:col-span-2">{error}</p> : null}
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white sm:col-span-2">Create product</button>
      </form>
    </div>
  );
}
