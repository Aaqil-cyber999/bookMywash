import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { ToastProvider } from "@/components/ui/overlay";
import { AppPrefsProvider, type Lang } from "@/components/providers/app-prefs";
import { KeyboardAvoid } from "@/components/providers/keyboard-avoid";
import { NavLoader } from "@/components/providers/nav-loader";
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("bmw_lang")?.value;
  const initialLang: Lang = rawLang === "si" || rawLang === "ta" ? rawLang : "en";

  return (
    <html lang={initialLang} className={`${jakarta.variable} ${sora.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AppPrefsProvider initialLang={initialLang}>
          <Suspense fallback={null}>
            <NavLoader />
          </Suspense>
          <KeyboardAvoid />
          <ToastProvider>{children}</ToastProvider>
        </AppPrefsProvider>
      </body>
    </html>
  );
}
