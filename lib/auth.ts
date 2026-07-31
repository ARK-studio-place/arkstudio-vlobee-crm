import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";

const AUTH_COOKIE = "admin_session";
const secret = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "dev-only-secret-change-me",
);

type SessionPayload = {
  userId: number;
  role: "ADMIN";
  email: string;
};

export async function signAdminSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("2d")
    .sign(secret);
}

export async function verifyAdminSession(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as SessionPayload;
}

export async function getAdminSession() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  try {
    return await verifyAdminSession(token);
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login");
  }
  return session;
}

export async function clearSessionCookie() {
  (await cookies()).set(AUTH_COOKIE, "", {
    expires: new Date(0),
    path: "/",
  });
}

export const adminCookieName = AUTH_COOKIE;
