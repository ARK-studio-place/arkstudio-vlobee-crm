import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatusAction } from "../../actions";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const order = await db.order.findUnique({
    where: { id: Number(id) },
    include: {
      items: {
        include: {
          product: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!order) notFound();

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
      <p className="text-sm text-slate-600">
        {order.customerName} • {order.phone} • {order.email || "No email"}
      </p>
      <p className="text-sm text-slate-600">
        {order.addressLine1}, {order.addressLine2 ? `${order.addressLine2}, ` : ""}
        {order.city}, {order.state} {order.postalCode}, {order.country}
      </p>

      <div className="space-y-2">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between text-sm">
            <p>
              {item.product.name} x {item.quantity}
            </p>
            <p>₹{item.lineTotal.toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>

      <p className="text-lg font-bold">Total: ₹{order.total.toLocaleString("en-IN")}</p>

      <form action={updateOrderStatusAction} className="flex items-end gap-3">
        <input type="hidden" name="id" value={order.id} />
        <div>
          <p className="mb-1 text-sm font-medium">Order status</p>
          <select name="status" defaultValue={order.status} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="pending">pending</option>
            <option value="confirmed">confirmed</option>
            <option value="shipped">shipped</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Update</button>
      </form>
    </div>
  );
}
