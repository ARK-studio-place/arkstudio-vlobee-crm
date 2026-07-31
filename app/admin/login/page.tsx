import { loginAction } from "../actions";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">Admin login</h1>
      <p className="mt-1 text-sm text-slate-600">Sign in to manage products and orders.</p>
      <form action={loginAction} className="mt-4 space-y-3">
        <input name="email" type="email" required placeholder="Email" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input name="password" type="password" required placeholder="Password" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Login</button>
      </form>
    </div>
  );
}
