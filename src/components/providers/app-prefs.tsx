"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "si" | "ta";

const DICT = {
  en: {
    explore: "Explore Shops",
    services: "Services",
    offers: "Offers",
    howItWorks: "How it works",
    forBusiness: "For Business",
    signIn: "Sign in",
    getStarted: "Get started",
    heroBadge: "Sri Lanka's #1 vehicle washing & detailing marketplace",
    heroTitle1: "Find. Book.",
    heroTitle2: "Shine.",
    heroSubtitle: "Discover and book the best car washes near you. Compare real shop photos, transparent LKR prices and live time slots across Sri Lanka.",
    location: "Location",
    locationPlaceholder: "City or shop name",
    myLocation: "My location",
    locating: "Finding...",
    service: "Service",
    anyService: "Any wash service",
    date: "Date",
    search: "Search",
    verified: "Verified wash centres",
    liveSlots: "Live slot availability",
    avgRating: "4.8 avg customer rating",
    registerShop: "Register your shop",
  },
  si: {
    explore: "සාප්පු සොයන්න",
    services: "සේවා",
    offers: "දීමනා",
    howItWorks: "ක්‍රියා කරන ආකාරය",
    forBusiness: "ව්‍යාපාර සඳහා",
    signIn: "පිවිසෙන්න",
    getStarted: "ආරම්භ කරන්න",
    heroBadge: "ශ්‍රී ලංකාවේ අංක 1 වාහන සේදුම් වෙළඳපොළ",
    heroTitle1: "සොයන්න. වෙන්කරන්න.",
    heroTitle2: "දිදුලන්න.",
    heroSubtitle: "ඔබ අසල හොඳම කාර් වොෂ් සොයා වෙන්කරවා ගන්න. සැබෑ ඡායාරූප, LKR මිල ගණන් සහ සජීවී වේලාවන් සසඳන්න.",
    location: "ස්ථානය",
    locationPlaceholder: "නගරය හෝ සාප්පු නම",
    myLocation: "මගේ ස්ථානය",
    locating: "සොයමින්...",
    service: "සේවාව",
    anyService: "ඕනෑම සේවාවක්",
    date: "දිනය",
    search: "සොයන්න",
    verified: "තහවුරු කළ මධ්‍යස්ථාන",
    liveSlots: "සජීවී වේලාවන්",
    avgRating: "4.8 සාමාන්‍ය ශ්‍රේණිගත කිරීම",
    registerShop: "සාප්පුව ලියාපදිංචි කරන්න",
  },
  ta: {
    explore: "கடைகளை ஆராயுங்கள்",
    services: "சேவைகள்",
    offers: "சலுகைகள்",
    howItWorks: "எப்படி செயல்படும்",
    forBusiness: "வணிகங்களுக்கு",
    signIn: "உள்நுழைக",
    getStarted: "தொடங்கவும்",
    heroBadge: "இலங்கையின் #1 வாகனக் கழுவும் சந்தை",
    heroTitle1: "கண்டறியுங்கள். முன்பதிவு.",
    heroTitle2: "பளபளப்பு.",
    heroSubtitle: "உங்களுக்கு அருகிலுள்ள சிறந்த கார் வாஷ் கடைகளைக் கண்டறிந்து முன்பதிவு செய்யுங்கள். உண்மையான புகைப்படங்கள் மற்றும் LKR விலைகளை ஒப்பிடுங்கள்.",
    location: "இடம்",
    locationPlaceholder: "நகரம் அல்லது கடைப் பெயர்",
    myLocation: "எனது இடம்",
    locating: "தேடுகிறது...",
    service: "சேவை",
    anyService: "எந்த சேவையும்",
    date: "தேதி",
    search: "தேடு",
    verified: "சரிபார்க்கப்பட்ட கடைகள்",
    liveSlots: "நேரடி நேர முன்பதிவு",
    avgRating: "4.8 சராசரி மதிப்பீடு",
    registerShop: "கடையை பதிவு செய்யவும்",
  },
} as const;

type Dict = (typeof DICT)["en"];

const AppPrefsContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  dark: boolean;
  toggleDark: () => void;
} | null>(null);

export function AppPrefsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("bmw_lang") as Lang | null;
    if (savedLang && savedLang in DICT) setLangState(savedLang);
    const savedDark = localStorage.getItem("bmw_dark") === "1";
    setDark(savedDark);
    document.documentElement.classList.toggle("dark", savedDark);
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    localStorage.setItem("bmw_lang", l);
  }

  function toggleDark() {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem("bmw_dark", next ? "1" : "0");
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }

  return (
    <AppPrefsContext.Provider value={{ lang, setLang, t: DICT[lang] as unknown as Dict, dark, toggleDark }}>
      {children}
    </AppPrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(AppPrefsContext);
  if (!ctx) {
    return {
      lang: "en" as Lang,
      setLang: () => {},
      t: DICT.en,
      dark: false,
      toggleDark: () => {},
    };
  }
  return ctx;
}
