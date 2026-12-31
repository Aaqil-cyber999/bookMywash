import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { ToastProvider } from "@/components/ui/overlay";
import { AppPrefsProvider } from "@/components/providers/app-prefs";
import { KeyboardAvoid } from "@/components/providers/keyboard-avoid";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "BookMyWash.lk — Find. Book. Shine. | Sri Lanka's Car Wash Marketplace",
    template: "%s · BookMyWash.lk",
  },
  description:
    "Discover, compare and book the best car washes and detailing studios across Sri Lanka. Real photos, transparent LKR pricing and instant confirmation.",
  keywords: ["car wash Sri Lanka", "car detailing Colombo", "ceramic coating", "book car wash online"],
};

export const viewport: Viewport = {
  themeColor: "#0a1020",
  interactiveWidget: "resizes-content",
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${sora.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AppPrefsProvider>
          <KeyboardAvoid />
          <ToastProvider>{children}</ToastProvider>
        </AppPrefsProvider>
      </body>
    </html>
  );
}
