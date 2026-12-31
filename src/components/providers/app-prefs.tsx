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
    heroSubtitle: "Compare and book verified car washes across Sri Lanka.",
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
    // Homepage sections
    browseServices: "Browse services",
    allWord: "All",
    curatedStudios: "Popular near you",
    curatedSub: "Top car washes across Sri Lanka.",
    exploreAll: "Explore all",
    topRated: "Top-rated in Sri Lanka",
    seeAll: "See all",
    skipQueue: "Skip the Saturday morning queue.",
    skipQueueSub: "Pick a verified studio, see real bay availability, and drive straight in with your booking QR code.",
    verifiedStudios: "Verified studios",
    washesBooked: "Washes booked",
    avgRatingLabel: "Average rating",
    offerTitle: "Full detailing packages",
    bookNow: "Explore detailing",
    listShop: "List your car wash shop",
    connectWa: "Connect on WhatsApp",
    faqSupport: "Support",
    faqHeading: "Frequently asked questions",
    // Explore page
    discoverTitle: "Discover wash studios",
    verifiedReady: "verified studios ready for booking",
    searchExplorePh: "Search city, area or studio name…",
    allServicesChip: "All services",
    openNow: "Open now",
    under3k: "Under 3k",
    nearMe: "Near me",
    filters: "Filters",
    fullGrid: "Full grid",
    showMap: "Show map",
    noMatch: "No matching studios found",
    clearFilters: "Clear all filters",
    // Partner contact page
    directOnboarding: "Direct Partner Onboarding",
    registerTitle: "Register your shop with us",
    registerSub: "We onboard every car wash personally so your photos, services and LKR pricing look great from day one.",
    whatsapp: "WhatsApp",
    callDirectly: "Call directly",
    sendSms: "Send SMS",
    chatNow: "Chat now →",
    tapToCall: "Tap to call",
    textMessage: "Text message",
    // Support page
    helpCentre: "Help centre",
    helpTitle: "How can we help?",
    helpSub: "Reach out about bookings, refunds, partner onboarding or technical issues.",
    sendMessageTitle: "Send us a message",
    sendMessage: "Send message",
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
    heroSubtitle: "ශ්‍රී ලංකාවේ තහවුරු කළ කාර් වොෂ් සසඳා වෙන්කරන්න.",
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
    browseServices: "සේවා බලන්න",
    allWord: "සියල්ල",
    curatedStudios: "ඔබ අසල ජනප්‍රිය",
    curatedSub: "ශ්‍රී ලංකාවේ හොඳම කාර් වොෂ් සාප්පු.",
    exploreAll: "සියල්ල බලන්න",
    topRated: "ශ්‍රී ලංකාවේ ඉහළම ශ්‍රේණිගත",
    seeAll: "සියල්ල බලන්න",
    skipQueue: "සෙනසුරාදා පෝලිම මඟ හරින්න.",
    skipQueueSub: "තහවුරු කළ සාප්පුවක් තෝරා, සජීවී වේලාවක් වෙන්කර QR කේතය සමඟ කෙලින්ම ඇතුළු වන්න.",
    verifiedStudios: "තහවුරු කළ සාප්පු",
    washesBooked: "වෙන්කිරීම්",
    avgRatingLabel: "සාමාන්‍ය ශ්‍රේණිය",
    offerTitle: "සම්පූර්ණ ඩීටේලින් පැකේජ",
    bookNow: "සේවා බලන්න",
    listShop: "ඔබේ කාර් වොෂ් සාප්පුව එක් කරන්න",
    connectWa: "WhatsApp ඔස්සේ සම්බන්ධ වන්න",
    faqSupport: "සහාය",
    faqHeading: "නිතර අසන ප්‍රශ්න",
    discoverTitle: "සාප්පු සොයා ගන්න",
    verifiedReady: "තහවුරු කළ සාප්පු සූදානම්",
    searchExplorePh: "නගරය, ප්‍රදේශය හෝ සාප්පු නම...",
    allServicesChip: "සියලු සේවා",
    openNow: "දැන් විවෘතයි",
    under3k: "3k අඩු",
    nearMe: "මා අසල",
    filters: "පෙරහන්",
    fullGrid: "සම්පූර්ණ දසුන",
    showMap: "සිතියම පෙන්වන්න",
    noMatch: "ගැළපෙන සාප්පු හමු නොවීය",
    clearFilters: "පෙරහන් ඉවත් කරන්න",
    directOnboarding: "සෘජු හවුල්කාර ලියාපදිංචිය",
    registerTitle: "ඔබේ සාප්පුව අප සමඟ ලියාපදිංචි කරන්න",
    registerSub: "ඔබේ ඡායාරූප, සේවා සහ LKR මිල ගණන් පළමු දිනයේ සිටම විශිෂ්ට ලෙස සකස් කිරීමට අපි පෞද්ගලිකව උදව් කරමු.",
    whatsapp: "WhatsApp",
    callDirectly: "සෘජුවම අමතන්න",
    sendSms: "SMS යවන්න",
    chatNow: "දැන් කතා කරන්න →",
    tapToCall: "ඇමතුමක් ගන්න",
    textMessage: "කෙටි පණිවිඩය",
    helpCentre: "උපකාරක මධ්‍යස්ථානය",
    helpTitle: "අපට උදව් කළ හැක්කේ කෙසේද?",
    helpSub: "වෙන්කිරීම්, මුදල් ආපසු ගෙවීම් හෝ හවුල්කාර ලියාපදිංචිය සම්බන්ධයෙන් සම්බන්ධ වන්න.",
    sendMessageTitle: "අපට පණිවිඩයක් යවන්න",
    sendMessage: "පණිවිඩය යවන්න",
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
    heroSubtitle: "இலங்கையின் சரிபார்க்கப்பட்ட கார் வாஷ் கடைகளை முன்பதிவு செய்யுங்கள்.",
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
    browseServices: "சேவைகளைப் பார்க்கவும்",
    allWord: "அனைத்தும்",
    curatedStudios: "உங்கள் அருகில் பிரபலமானவை",
    curatedSub: "இலங்கையின் சிறந்த கார் வாஷ் கடைகள்.",
    exploreAll: "அனைத்தையும் காண்க",
    topRated: "இலங்கையில் சிறந்த மதிப்பீடு",
    seeAll: "அனைத்தும்",
    skipQueue: "சனிக்கிழமை வரிசையைத் தவிருங்கள்.",
    skipQueueSub: "சரிபார்க்கப்பட்ட கடையைத் தேர்ந்தெடுத்து, QR குறியீட்டுடன் நேரடியாக உள்ளே செல்லுங்கள்.",
    verifiedStudios: "சரிபார்க்கப்பட்ட கடைகள்",
    washesBooked: "முன்பதிவுகள்",
    avgRatingLabel: "சராசரி மதிப்பீடு",
    offerTitle: "முழு டீடெய்லிங் தொகுப்புகள்",
    bookNow: "விவரங்களைப் பார்க்க",
    listShop: "உங்கள் கார் வாஷ் கடையைச் சேர்க்கவும்",
    connectWa: "WhatsApp-இல் தொடர்பு கொள்ளவும்",
    faqSupport: "ஆதரவு",
    faqHeading: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    discoverTitle: "கடைகளைக் கண்டறியுங்கள்",
    verifiedReady: "சரிபார்க்கப்பட்ட கடைகள் தயாராக உள்ளன",
    searchExplorePh: "நகரம், பகுதி அல்லது கடைப் பெயர்...",
    allServicesChip: "அனைத்து சேவைகள்",
    openNow: "இப்போது திறந்துள்ளது",
    under3k: "3k கீழ்",
    nearMe: "என் அருகில்",
    filters: "வடிகட்டிகள்",
    fullGrid: "முழு காட்சி",
    showMap: "வரைபடம்",
    noMatch: "பொருந்தும் கடைகள் இல்லை",
    clearFilters: "வடிகட்டிகளை நீக்கு",
    directOnboarding: "நேரடி கூட்டாளர் பதிவு",
    registerTitle: "உங்கள் கடையை எங்களுடன் பதிவு செய்யவும்",
    registerSub: "உங்கள் புகைப்படங்கள், சேவைகள் மற்றும் LKR விலைகள் முதல் நாளிலிருந்தே சிறப்பாக அமைக்க நாங்கள் உதவுகிறோம்.",
    whatsapp: "WhatsApp",
    callDirectly: "நேரடியாக அழைக்கவும்",
    sendSms: "SMS அனுப்பவும்",
    chatNow: "இப்போது உரையாடு →",
    tapToCall: "அழைக்கவும்",
    textMessage: "குறுஞ்செய்தி",
    helpCentre: "உதவி மையம்",
    helpTitle: "நாங்கள் எப்படி உதவலாம்?",
    helpSub: "முன்பதிவுகள், பணம் திரும்பப் பெறுதல் அல்லது தொழில்நுட்ப உதவிகளுக்குத் தொடர்பு கொள்ளவும்.",
    sendMessageTitle: "செய்தி அனுப்பவும்",
    sendMessage: "செய்தியை அனுப்பு",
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

export function AppPrefsProvider({
  children,
  initialLang = "en",
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const dark = false;

  useEffect(() => {
    const cookieMatch = document.cookie.match(/(?:^|;\s*)bmw_lang=(en|si|ta)(?:;|$)/);
    const savedLang = (cookieMatch?.[1] ?? localStorage.getItem("bmw_lang")) as Lang | null;
    if (savedLang && savedLang in DICT) {
      setLangState(savedLang);
      document.cookie = `bmw_lang=${savedLang}; path=/; max-age=31536000; SameSite=Lax`;
    }
    localStorage.removeItem("bmw_dark");
    document.documentElement.classList.remove("dark");
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    localStorage.setItem("bmw_lang", l);
    document.cookie = `bmw_lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
  }

  function toggleDark() {
    document.documentElement.classList.remove("dark");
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
