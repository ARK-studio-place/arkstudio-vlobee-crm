import Link from "next/link";

export default async function OrderConfirmationPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;

  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
      <h1 className="text-2xl font-bold text-emerald-800">Order placed successfully</h1>
      <p className="text-sm text-emerald-700">Your order ID is</p>
      <p className="text-xl font-bold text-emerald-900">{orderNumber}</p>
      <p className="text-sm text-emerald-700">
        We will contact you soon to confirm your cash on delivery order.
      </p>
      <Link href="/products" className="inline-flex rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">
        Continue shopping
      </Link>
    </div>
  );
}
