import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export default async function AdminOrdersPage() {
  await requireAdmin();

  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Orders</h1>
      {orders.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-slate-600">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/admin/orders/${order.id}`} className="block rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="rounded-full bg-slate-100 px-2 py-1 text-xs capitalize">{order.status}</p>
              </div>
              <p className="text-sm text-slate-600">{order.customerName} • {order.phone}</p>
              <p className="text-sm font-medium">₹{order.total.toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
