import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { requireRole, type UserRole } from "./auth";
import { zodErrorMessage } from "./validations";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function parseBody<T>(req: Request, schema: ZodType<T>) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { data: null, error: fail("Invalid JSON body") };
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    return { data: null, error: fail(zodErrorMessage(result.error as ZodError), 422) };
  }
  return { data: result.data, error: null };
}

export async function guard(roles: UserRole[]) {
  const res = await requireRole(roles);
  if (res.error || !res.user) {
    return { user: null, response: fail(res.error ?? "Unauthorized", res.status) };
  }
  return { user: res.user, response: null };
}

/** Returns the shop owned by the current shop-owner user (first shop). */
export async function ownerShopId(user: NonNullable<Awaited<ReturnType<typeof requireRole>>["user"]>) {
  return user.shopOwner?.shops[0]?.id ?? null;
}
