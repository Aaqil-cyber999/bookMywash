import { prisma } from "./prisma";

/**
 * Sends a transactional email. If RESEND_API_KEY + EMAIL_FROM are configured,
 * the email is delivered through the Resend HTTP API. Otherwise it is recorded
 * in the EmailLog table (status LOGGED) so it can be inspected in development.
 */
export async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  let status = "LOGGED";
  if (apiKey && from) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to, subject, html }),
      });
      status = res.ok ? "SENT" : "FAILED";
    } catch {
      status = "FAILED";
    }
  }
  await prisma.emailLog.create({ data: { to, subject, body: html, status } });
  return status;
}

export async function notify(
  userId: string,
  title: string,
  message: string,
  type: "BOOKING" | "OFFER" | "SYSTEM" = "SYSTEM",
  link?: string
) {
  await prisma.notification.create({
    data: { userId, title, message, type, link },
  });
}

export async function notifyAdmins(title: string, message: string, link?: string) {
  const admins = await prisma.user.findMany({
    where: { role: "SUPER_ADMIN" },
    select: { id: true },
  });
  await prisma.notification.createMany({
    data: admins.map((a) => ({ userId: a.id, title, message, type: "SYSTEM", link })),
  });
}

export function bookingEmailHtml(b: {
  bookingRef: string;
  customerName: string;
  shopName: string;
  shopAddress: string;
  date: string;
  time: string;
  services: string[];
  vehicle: string;
  total: number;
  paymentStatus: string;
}) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;background:#0B1220;color:#fff;border-radius:16px;overflow:hidden">
    <div style="padding:28px;background:linear-gradient(135deg,#0B1220,#13284a)">
      <h1 style="margin:0;font-size:22px">BookMyWash</h1>
      <p style="color:#7ee7ff;margin:6px 0 0">Your Ride Deserves a Fresh Start.</p>
    </div>
    <div style="padding:28px;background:#fff;color:#0B1220">
      <p>Hi ${b.customerName}, your booking is received.</p>
      <h2 style="margin:0 0 12px">Ref: ${b.bookingRef}</h2>
      <p><b>${b.shopName}</b><br/>${b.shopAddress}</p>
      <p>${b.date} at ${b.time}<br/>${b.vehicle}</p>
      <p>${b.services.join(", ")}</p>
      <p style="font-size:18px"><b>Total: LKR ${b.total.toLocaleString()}</b> (${b.paymentStatus})</p>
    </div>
  </div>`;
}
