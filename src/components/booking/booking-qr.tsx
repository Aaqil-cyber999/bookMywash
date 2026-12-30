"use client";

import { QRCodeSVG } from "qrcode.react";

export function BookingQr({ value }: { value: string }) {
  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-ink-100 bg-white p-4 shadow-sm">
      <QRCodeSVG value={value} size={140} />
      <p className="mt-2 text-[11px] font-medium text-ink-400">Scan at bay check-in</p>
    </div>
  );
}
