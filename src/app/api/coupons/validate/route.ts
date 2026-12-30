import { z } from "zod";
import { fail, ok, parseBody } from "@/lib/api";
import { validateCoupon } from "@/lib/platform";

export async function POST(req: Request) {
  const { data, error } = await parseBody(
    req,
    z.object({ code: z.string().min(1), subtotalLkr: z.number().int().min(0) })
  );
  if (error || !data) return error!;
  const res = await validateCoupon(data.code, data.subtotalLkr);
  if (!res.ok) return fail(res.error, 400);
  return ok({
    code: res.coupon.code,
    description: res.coupon.description,
    discountLkr: res.discount,
  });
}
