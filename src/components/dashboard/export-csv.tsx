"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ExportCsvButton({ rows }: { rows: { shop: string; city: string; bookings: number; gross: number; commission: number; net: number }[] }) {
  function download() {
    const header = "Shop,City,Completed Bookings,Gross LKR,Commission LKR,Net Shop Earnings LKR\n";
    const body = rows.map((r) => `"${r.shop}","${r.city}",${r.bookings},${r.gross},${r.commission},${r.net}`).join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookmywash-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Button variant="accent" onClick={download}>
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
