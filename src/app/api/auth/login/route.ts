import { cookies } from "next/headers";
import { fail, ok, parseBody } from "@/lib/api";
import { createSessionToken, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, loginSchema);
  if (error || !data) return error!;

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) return fail("Invalid email or password", 401);
  if (user.status === "SUSPENDED") return fail("Your account has been suspended. Contact support.", 403);

  const valid = await verifyPassword(data.password, user.passwordHash);
  if (!valid) return fail("Invalid email or password", 401);

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role as "CUSTOMER" | "SHOP_OWNER" | "SUPER_ADMIN",
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return ok({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
