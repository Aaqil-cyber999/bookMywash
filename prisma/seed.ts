/* eslint-disable no-console */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---------- deterministic PRNG ----------
let seed = 20261230;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const refChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const usedRefs = new Set<string>();
function bookingRef() {
  let r = "";
  do {
    r = "BMW-" + Array.from({ length: 6 }, () => refChars[Math.floor(rand() * refChars.length)]).join("");
  } while (usedRefs.has(r));
  usedRefs.add(r);
  return r;
}
let refCounter = 1000;
const referral = (name: string) => `${name.split(" ")[0].toUpperCase().slice(0, 5)}${refCounter++}`;

// ---------- static data ----------
const CATEGORIES = [
  { slug: "basic-exterior-wash", name: "Basic Exterior Wash", icon: "Droplets", image: "/images/services/basic-wash.jpg", description: "A fast, thorough exterior rinse, shampoo and hand-dry that removes everyday road grime and dust." },
  { slug: "full-wash", name: "Full Exterior & Interior Wash", icon: "Car", image: "/images/services/full-wash.jpg", description: "Complete wash inside and out — exterior shampoo, vacuuming, dashboard wipe-down and glass cleaning." },
  { slug: "premium-wash", name: "Premium Car Wash", icon: "Sparkles", image: "/images/services/premium-wash.jpg", description: "Snow-foam pre-wash, two-bucket hand wash, wheel deep-clean and spray sealant for a deep gloss." },
  { slug: "interior-deep-cleaning", name: "Interior Deep Cleaning", icon: "Armchair", image: "/images/services/interior-cleaning.jpg", description: "Seat shampoo, steam sanitisation, leather conditioning and carpet extraction for a like-new cabin." },
  { slug: "exterior-detailing", name: "Exterior Detailing", icon: "Gem", image: "/images/services/exterior-detailing.jpg", description: "Iron fallout removal, clay bar decontamination and trim restoration for flawless paintwork." },
  { slug: "paint-polishing", name: "Paint Polishing", icon: "Disc3", image: "/images/services/paint-polishing.jpg", description: "Machine polishing to remove swirl marks, light scratches and oxidation, restoring depth and clarity." },
  { slug: "ceramic-coating", name: "Ceramic Coating", icon: "ShieldCheck", image: "/images/services/ceramic-coating.jpg", description: "9H nano-ceramic protection with extreme hydrophobic beading and long-term UV & tropical rain defence." },
  { slug: "waxing", name: "Waxing", icon: "Sun", image: "/images/services/waxing.jpg", description: "Premium carnauba hand wax for a warm, wet-look shine and months of paint protection." },
  { slug: "engine-bay-cleaning", name: "Engine Bay Cleaning", icon: "Cog", image: "/images/services/engine-bay.jpg", description: "Safe degreasing, low-pressure rinse and dressing of plastics and hoses for a showroom engine bay." },
  { slug: "motorcycle-washing", name: "Motorcycle Washing", icon: "Bike", image: "/images/services/motorcycle-wash.jpg", description: "Foam wash, chain degrease and lube, and chrome polish for scooters, bikes and superbikes." },
  { slug: "suv-van-cleaning", name: "SUV & Van Cleaning", icon: "Truck", image: "/images/services/suv-van-wash.jpg", description: "Oversized-vehicle wash for SUVs, KDH vans, MPVs and pickups — including third-row vacuuming." },
  { slug: "full-vehicle-detailing", name: "Full Vehicle Detailing", icon: "Award", image: "/images/services/full-detailing.jpg", description: "The complete showroom treatment — interior, exterior, engine bay and paint enhancement in one visit." },
];

type Tpl = { cat: string; name: string; price: number; dur: number; vt: string[]; desc: string };
const SERVICE_TEMPLATES: Tpl[] = [
  { cat: "basic-exterior-wash", name: "Express Exterior Wash", price: 1500, dur: 30, vt: ["CAR", "SUV", "VAN"], desc: "Pre-rinse, pH-neutral shampoo, wheel rinse and spot-free hand dry. Perfect for a weekly refresh." },
  { cat: "full-wash", name: "Wash & Vacuum Combo", price: 2800, dur: 60, vt: ["CAR", "SUV", "VAN"], desc: "Exterior shampoo wash plus full interior vacuum, mats cleaned, dashboard wipe and streak-free glass." },
  { cat: "premium-wash", name: "Premium Snow Foam Wash", price: 4500, dur: 75, vt: ["CAR", "SUV", "VAN"], desc: "Thick snow-foam pre-soak, two-bucket hand wash, wheel barrel cleaning, tyre dressing and spray sealant." },
  { cat: "interior-deep-cleaning", name: "Interior Deep Clean & Shampoo", price: 8500, dur: 180, vt: ["CAR", "SUV", "VAN"], desc: "Hot-water extraction of seats and carpets, steam sanitising of vents, leather clean and conditioning." },
  { cat: "exterior-detailing", name: "Exterior Decontamination Detail", price: 12000, dur: 180, vt: ["CAR", "SUV"], desc: "Iron & tar removal, clay bar treatment, trim restoration and a durable paint sealant." },
  { cat: "paint-polishing", name: "2-Stage Paint Correction", price: 22000, dur: 300, vt: ["CAR", "SUV"], desc: "Cut and finish machine polish that removes up to 85% of swirls and scratches. Includes paint depth readings." },
  { cat: "ceramic-coating", name: "9H Ceramic Coating (2-Year)", price: 65000, dur: 480, vt: ["CAR", "SUV"], desc: "Single-stage polish followed by professional-grade 9H ceramic. Hydrophobic, UV and bird-dropping resistant." },
  { cat: "waxing", name: "Carnauba Hand Wax", price: 6000, dur: 90, vt: ["CAR", "SUV", "VAN"], desc: "Premium Brazilian carnauba applied by hand for a deep, warm gloss and up to 3 months of protection." },
  { cat: "engine-bay-cleaning", name: "Engine Bay Detailing", price: 3500, dur: 45, vt: ["CAR", "SUV", "VAN"], desc: "Electronics masked, citrus degreaser, gentle steam rinse and satin dressing of plastics and hoses." },
  { cat: "motorcycle-washing", name: "Motorcycle Foam Wash", price: 800, dur: 30, vt: ["MOTORCYCLE"], desc: "Foam wash, wheel and chain degrease, chain lube and chrome shine for bikes and scooters." },
  { cat: "suv-van-cleaning", name: "SUV / Van Full Wash", price: 3800, dur: 75, vt: ["SUV", "VAN", "OTHER"], desc: "Full exterior wash and interior vacuum for 7-seaters, KDH vans, Prados and double cabs." },
  { cat: "full-vehicle-detailing", name: "Complete Showroom Detail", price: 35000, dur: 360, vt: ["CAR", "SUV"], desc: "Interior deep clean, exterior decontamination, one-step polish, engine bay detail and 6-month sealant." },
];

const ADDONS = [
  { id: "tyre-shine", name: "Tyre shine & dressing", priceLkr: 400, durationMinutes: 10 },
  { id: "glass-coat", name: "Rain-repellent glass coat", priceLkr: 1500, durationMinutes: 15 },
  { id: "odour", name: "Ozone odour elimination", priceLkr: 2000, durationMinutes: 30 },
  { id: "underbody", name: "Underbody wash", priceLkr: 1200, durationMinutes: 15 },
  { id: "headlight", name: "Headlight restoration", priceLkr: 3000, durationMinutes: 30 },
];

const H = (o: string, c: string, sunClosed = false, sat?: [string, string]) => ({
  mon: { open: o, close: c, closed: false },
  tue: { open: o, close: c, closed: false },
  wed: { open: o, close: c, closed: false },
  thu: { open: o, close: c, closed: false },
  fri: { open: o, close: c, closed: false },
  sat: { open: sat?.[0] ?? o, close: sat?.[1] ?? c, closed: false },
  sun: { open: "09:00", close: "16:00", closed: sunClosed },
});

interface ShopSeed {
  name: string; slug: string; city: string; district: string; address: string; lat: number; lng: number;
  cover: string; gallery: string[]; phone: string; tagline: string; description: string;
  mult: number; services: string[]; facilities: string[]; hours: ReturnType<typeof H>;
  status: "APPROVED" | "PENDING" | "SUSPENDED" | "REJECTED"; featured?: boolean; verified?: boolean;
  commission?: number; bays: number; owner: string; ownerEmail: string; regNo: string; rejection?: string;
}

const SHOPS: ShopSeed[] = [
  {
    name: "ShineLab Detailing Studio", slug: "shinelab-detailing-studio", city: "Colombo", district: "Colombo",
    address: "45 Galle Road, Kollupitiya, Colombo 03", lat: 6.9106, lng: 79.8507,
    cover: "/images/shops/shinelab-colombo.jpg",
    gallery: ["/images/services/ceramic-coating.jpg", "/images/services/full-detailing.jpg", "/images/stock/hero-garage.jpg", "/images/services/paint-polishing.jpg", "/images/stock/car-09.jpg"],
    phone: "0112 574 890", tagline: "Colombo's reference studio for paint correction & ceramic.",
    description: "ShineLab is a climate-controlled detailing studio in the heart of Kollupitiya, trusted by Colombo's luxury and performance car owners since 2016. Our IDA-certified detailers specialise in multi-stage paint correction, ceramic coatings rated for Sri Lanka's tropical sun and monsoon rains, and meticulous interior restoration. Every vehicle is inspected under 6500K LED lighting and photographed before hand-over.",
    mult: 1.35, services: ["premium-wash", "interior-deep-cleaning", "exterior-detailing", "paint-polishing", "ceramic-coating", "waxing", "engine-bay-cleaning", "full-vehicle-detailing"],
    facilities: ["Air-Conditioned Lounge", "Free Wi-Fi", "Specialty Coffee Bar", "CCTV Monitored Bays", "Ceramic Curing Booth", "Card & QR Payments", "Covered Parking"],
    hours: H("08:00", "19:00", false, ["08:00", "20:00"]), status: "APPROVED", featured: true, verified: true, commission: 12, bays: 3,
    owner: "Dilan Perera", ownerEmail: "owner@bookmywash.lk", regNo: "PV 00213456",
  },
  {
    name: "AquaPrime Car Wash", slug: "aquaprime-car-wash-nugegoda", city: "Nugegoda", district: "Colombo",
    address: "112 High Level Road, Nugegoda", lat: 6.8723, lng: 79.889,
    cover: "/images/shops/aquaprime-nugegoda.jpg",
    gallery: ["/images/services/basic-wash.jpg", "/images/services/full-wash.jpg", "/images/stock/pressure-wash.jpg", "/images/stock/car-02.jpg", "/images/services/suv-van-wash.jpg"],
    phone: "0112 852 341", tagline: "Fast, friendly and spotless — Nugegoda's favourite wash.",
    description: "AquaPrime is a family-run car wash serving Nugegoda and the High Level Road corridor for over a decade. With three dedicated wash bays, RO-purified spot-free rinse water and a team of 12, we keep queues short and standards high. Drop your car on the way to work or relax in our waiting area while we take care of it.",
    mult: 1.0, services: ["basic-exterior-wash", "full-wash", "premium-wash", "interior-deep-cleaning", "waxing", "engine-bay-cleaning", "motorcycle-washing", "suv-van-cleaning"],
    facilities: ["RO Purified Water", "Free Wi-Fi", "Express 30-Min Lane", "Card & QR Payments", "Foam Cannon Tech"],
    hours: H("07:30", "19:30"), status: "APPROVED", featured: true, verified: true, bays: 3,
    owner: "Nadeesha Fernando", ownerEmail: "aquaprime@bookmywash.lk", regNo: "PV 00187220",
  },
  {
    name: "Coastal Auto Spa", slug: "coastal-auto-spa-dehiwala", city: "Dehiwala", district: "Colombo",
    address: "28 Galle Road, Dehiwala", lat: 6.856, lng: 79.864,
    cover: "/images/shops/coastal-dehiwala.jpg",
    gallery: ["/images/services/premium-wash.jpg", "/images/services/waxing.jpg", "/images/stock/car-16.jpg", "/images/stock/hand-foam-wash.jpg", "/images/stock/suv-white.jpg"],
    phone: "0112 735 116", tagline: "Salt-air protection specialists by the sea.",
    description: "Living by the coast means salt, humidity and sand take a toll on your paint. Coastal Auto Spa offers underbody salt-removal washes, hand waxing and sealants designed for seaside motorists. Our open-air bays are shaded and breezy, and we're just a short walk from Dehiwala junction.",
    mult: 1.05, services: ["basic-exterior-wash", "full-wash", "premium-wash", "waxing", "exterior-detailing", "suv-van-cleaning"],
    facilities: ["Covered Parking", "Foam Cannon Tech", "Card & QR Payments", "RO Purified Water"],
    hours: H("08:00", "18:30"), status: "APPROVED", verified: true, bays: 2,
    owner: "Ruwan Jayasinghe", ownerEmail: "coastal@bookmywash.lk", regNo: "PV 00199812",
  },
  {
    name: "SpeedyWash Express", slug: "speedywash-express-maharagama", city: "Maharagama", district: "Colombo",
    address: "210 High Level Road, Maharagama", lat: 6.847, lng: 79.927,
    cover: "/images/shops/speedywash-maharagama.jpg",
    gallery: ["/images/services/basic-wash.jpg", "/images/stock/pressure-wash.jpg", "/images/services/motorcycle-wash.jpg", "/images/stock/car-13.jpg", "/images/stock/motorcycle-ktm.jpg"],
    phone: "0112 841 902", tagline: "In and out in 30 minutes. Guaranteed.",
    description: "SpeedyWash Express is built for busy commuters. Four parallel bays, a trained crew and a tight process mean most express washes are done in under 30 minutes. Great value pricing for cars, vans and motorcycles, with loyalty discounts for regulars.",
    mult: 0.8, services: ["basic-exterior-wash", "full-wash", "motorcycle-washing", "suv-van-cleaning", "engine-bay-cleaning"],
    facilities: ["Express 30-Min Lane", "Card & QR Payments", "CCTV Monitored Bays"],
    hours: H("07:00", "20:00"), status: "APPROVED", verified: true, commission: 8, bays: 4,
    owner: "Kasun Wickramasinghe", ownerEmail: "speedywash@bookmywash.lk", regNo: "PV 00230117",
  },
  {
    name: "Hill Country Car Care", slug: "hill-country-car-care-kandy", city: "Kandy", district: "Kandy",
    address: "77 Peradeniya Road, Kandy", lat: 7.2855, lng: 80.625,
    cover: "/images/shops/hillcountry-kandy.jpg",
    gallery: ["/images/stock/suv-honda.jpg", "/images/services/full-wash.jpg", "/images/services/interior-cleaning.jpg", "/images/services/engine-bay.jpg", "/images/stock/car-05.jpg"],
    phone: "0812 234 567", tagline: "Mud, mist and hill roads — we've got you covered.",
    description: "Serving Kandy and the central hills, Hill Country Car Care knows what mountain roads and monsoon mud do to a vehicle. We offer thorough underbody washes, interior deep cleans and engine bay detailing, with a cosy waiting lounge serving Ceylon tea from local estates.",
    mult: 0.95, services: ["basic-exterior-wash", "full-wash", "interior-deep-cleaning", "engine-bay-cleaning", "suv-van-cleaning", "waxing", "motorcycle-washing"],
    facilities: ["Air-Conditioned Lounge", "Free Wi-Fi", "Covered Parking", "Card & QR Payments"],
    hours: H("08:00", "18:00", true), status: "APPROVED", featured: true, verified: true, bays: 2,
    owner: "Chaminda Bandara", ownerEmail: "hillcountry@bookmywash.lk", regNo: "PV 00145533",
  },
  {
    name: "Fort Gloss Detailing", slug: "fort-gloss-detailing-galle", city: "Galle", district: "Galle",
    address: "15 Wakwella Road, Galle", lat: 6.042, lng: 80.217,
    cover: "/images/shops/fortgloss-galle.jpg",
    gallery: ["/images/stock/car-11.jpg", "/images/services/paint-polishing.jpg", "/images/services/waxing.jpg", "/images/services/exterior-detailing.jpg", "/images/stock/car-20.jpg"],
    phone: "0912 223 884", tagline: "Heritage craftsmanship for modern & classic cars.",
    description: "Housed in a restored colonial building minutes from Galle Fort, we bring old-world patience to modern detailing. Classic car owners, villa operators and tourists alike trust Fort Gloss for concours-level polishing, hand waxing and full showroom details.",
    mult: 1.2, services: ["premium-wash", "exterior-detailing", "paint-polishing", "waxing", "interior-deep-cleaning", "full-vehicle-detailing", "ceramic-coating"],
    facilities: ["Air-Conditioned Lounge", "Specialty Coffee Bar", "Free Wi-Fi", "Covered Parking", "Card & QR Payments"],
    hours: H("08:30", "18:00"), status: "APPROVED", featured: true, verified: true, bays: 2,
    owner: "Ishara Gunawardena", ownerEmail: "fortgloss@bookmywash.lk", regNo: "PV 00176641",
  },
  {
    name: "Lagoon Auto Wash", slug: "lagoon-auto-wash-negombo", city: "Negombo", district: "Gampaha",
    address: "340 Colombo Road, Negombo", lat: 7.208, lng: 79.84,
    cover: "/images/shops/lagoon-negombo.jpg",
    gallery: ["/images/stock/van.jpg", "/images/services/suv-van-wash.jpg", "/images/services/basic-wash.jpg", "/images/stock/pickup.jpg", "/images/stock/car-17.jpg"],
    phone: "0312 238 410", tagline: "Airport-side washes for vans, cabs and family cars.",
    description: "Close to Bandaranaike International Airport, Lagoon Auto Wash is the go-to for tour operators, airport taxi fleets and Negombo families. Our large yard comfortably handles KDH vans, buses and double cabs, and we offer fleet accounts with monthly invoicing.",
    mult: 0.9, services: ["basic-exterior-wash", "full-wash", "suv-van-cleaning", "interior-deep-cleaning", "engine-bay-cleaning", "motorcycle-washing"],
    facilities: ["Express 30-Min Lane", "Covered Parking", "Card & QR Payments", "RO Purified Water"],
    hours: H("07:00", "19:00"), status: "APPROVED", verified: false, bays: 3,
    owner: "Mohamed Rizwan", ownerEmail: "lagoon@bookmywash.lk", regNo: "PV 00210098",
  },
  {
    name: "Elite Auto Boutique", slug: "elite-auto-boutique-mount-lavinia", city: "Mount Lavinia", district: "Colombo",
    address: "5 Hotel Road, Mount Lavinia", lat: 6.838, lng: 79.865,
    cover: "/images/shops/elite-mountlavinia.jpg",
    gallery: ["/images/stock/hero-garage.jpg", "/images/services/ceramic-coating.jpg", "/images/stock/car-10.jpg", "/images/stock/car-14.jpg", "/images/services/full-detailing.jpg"],
    phone: "0112 711 345", tagline: "Boutique ceramic & PPF-grade care for supercars.",
    description: "Elite Auto Boutique is a by-appointment detailing atelier for exotic and high-end vehicles. Our epoxy-floored studio, filtered air and controlled curing environment let us deliver flawless ceramic coatings and paint correction that live up to the cars we work on.",
    mult: 1.5, services: ["premium-wash", "paint-polishing", "ceramic-coating", "full-vehicle-detailing", "interior-deep-cleaning"],
    facilities: ["Air-Conditioned Lounge", "Specialty Coffee Bar", "Free Wi-Fi", "Ceramic Curing Booth", "CCTV Monitored Bays", "Card & QR Payments"],
    hours: H("09:00", "18:00", true), status: "APPROVED", featured: true, verified: true, bays: 2,
    owner: "Shehan de Silva", ownerEmail: "elite@bookmywash.lk", regNo: "PV 00241876",
  },
  {
    name: "UrbanFoam Colombo 7", slug: "urbanfoam-colombo-7", city: "Colombo", district: "Colombo",
    address: "18 Ward Place, Colombo 07", lat: 6.911, lng: 79.867,
    cover: "/images/shops/urbanfoam-colombo7.jpg",
    gallery: ["/images/services/premium-wash.jpg", "/images/stock/hand-foam-wash.jpg", "/images/stock/car-03.jpg", "/images/stock/suv-rangerover.jpg", "/images/services/interior-cleaning.jpg"],
    phone: "0112 694 228", tagline: "Snow-foam washes with city convenience.",
    description: "UrbanFoam brings premium foam washing to Cinnamon Gardens. Book online, drop off your car, and grab a coffee nearby — we'll message you when it's ready. Known for our signature snow-foam wash and quick interior refresh packages.",
    mult: 1.15, services: ["basic-exterior-wash", "full-wash", "premium-wash", "interior-deep-cleaning", "waxing", "suv-van-cleaning"],
    facilities: ["Foam Cannon Tech", "Free Wi-Fi", "Card & QR Payments", "CCTV Monitored Bays"],
    hours: H("07:30", "19:00"), status: "APPROVED", verified: true, bays: 2,
    owner: "Anushka Rajapaksha", ownerEmail: "urbanfoam@bookmywash.lk", regNo: "PV 00255410",
  },
  {
    name: "Royal Auto Service Centre", slug: "royal-auto-service-kurunegala", city: "Kurunegala", district: "Kurunegala",
    address: "99 Kandy Road, Kurunegala", lat: 7.487, lng: 80.37,
    cover: "/images/shops/royal-kurunegala.jpg",
    gallery: ["/images/stock/workshop.jpg", "/images/services/engine-bay.jpg", "/images/services/suv-van-wash.jpg", "/images/stock/engine-service.jpg", "/images/stock/car-12.jpg"],
    phone: "0372 221 790", tagline: "The North Western Province's largest wash & service yard.",
    description: "Royal Auto Service Centre has four wash bays, a lube bay and a detailing room, serving Kurunegala motorists since 2009. From quick body washes to full engine bay degreasing, our experienced team handles every vehicle — from motorcycles to lorries.",
    mult: 0.85, services: ["basic-exterior-wash", "full-wash", "engine-bay-cleaning", "suv-van-cleaning", "motorcycle-washing", "waxing", "interior-deep-cleaning"],
    facilities: ["Express 30-Min Lane", "Covered Parking", "Card & QR Payments", "Free Wi-Fi"],
    hours: H("07:30", "18:30"), status: "APPROVED", verified: true, bays: 4,
    owner: "Sampath Herath", ownerEmail: "royal@bookmywash.lk", regNo: "PV 00122905",
  },
  // ---- non-public shops for admin workflows ----
  {
    name: "Wattala Wash Hub", slug: "wattala-wash-hub", city: "Wattala", district: "Gampaha",
    address: "56 Negombo Road, Wattala", lat: 6.9897, lng: 79.8913,
    cover: "/images/stock/car-13.jpg", gallery: ["/images/stock/car-07.jpg"],
    phone: "0112 930 456", tagline: "New in Wattala.", description: "A brand-new two-bay car wash on Negombo Road offering express washes and interior cleaning for Wattala and Hendala residents.",
    mult: 0.9, services: ["basic-exterior-wash", "full-wash", "interior-deep-cleaning"], facilities: ["Card & QR Payments"],
    hours: H("08:00", "18:00"), status: "PENDING", bays: 2, owner: "Tharindu Silva", ownerEmail: "wattala@bookmywash.lk", regNo: "PV 00270031",
  },
  {
    name: "Panadura Shine Point", slug: "panadura-shine-point", city: "Panadura", district: "Kalutara",
    address: "12 Galle Road, Panadura", lat: 6.7136, lng: 79.9046,
    cover: "/images/stock/car-18.jpg", gallery: ["/images/stock/car-21.jpg"],
    phone: "0382 245 671", tagline: "Shine on the Galle Road.", description: "Panadura Shine Point offers hand washing, waxing and polishing with a focus on careful, scratch-free techniques for daily drivers.",
    mult: 0.95, services: ["basic-exterior-wash", "premium-wash", "waxing", "paint-polishing"], facilities: ["Foam Cannon Tech", "Covered Parking"],
    hours: H("08:00", "18:30"), status: "PENDING", bays: 2, owner: "Pradeep Kumara", ownerEmail: "panadura@bookmywash.lk", regNo: "PV 00271188",
  },
  {
    name: "QuickClean Kottawa", slug: "quickclean-kottawa", city: "Kottawa", district: "Colombo",
    address: "301 High Level Road, Kottawa", lat: 6.8412, lng: 79.9653,
    cover: "/images/stock/car-23.jpg", gallery: [],
    phone: "0112 781 230", tagline: "Quick washes.", description: "Express exterior washing and vacuuming service near Kottawa junction, open seven days a week for commuters.",
    mult: 0.75, services: ["basic-exterior-wash", "full-wash"], facilities: ["Express 30-Min Lane"],
    hours: H("07:00", "19:00"), status: "SUSPENDED", bays: 2, owner: "Lahiru Dissanayake", ownerEmail: "quickclean@bookmywash.lk", regNo: "PV 00201145",
    rejection: "Suspended following repeated customer complaints about no-show appointments.",
  },
  {
    name: "Kelaniya Car Bath", slug: "kelaniya-car-bath", city: "Kelaniya", district: "Gampaha",
    address: "8 Kandy Road, Kelaniya", lat: 6.9553, lng: 79.922,
    cover: "/images/stock/car-24.jpg", gallery: [],
    phone: "0112 911 402", tagline: "", description: "Car washing services in Kelaniya with vacuuming, engine wash and body wash for cars and vans.",
    mult: 0.8, services: ["basic-exterior-wash"], facilities: [],
    hours: H("08:00", "18:00"), status: "REJECTED", bays: 1, owner: "Nimal Senanayake", ownerEmail: "kelaniya@bookmywash.lk", regNo: "N/A",
    rejection: "Business registration certificate could not be verified. Please re-apply with a valid BR document.",
  },
];

const CUSTOMERS = [
  ["Amaya Wijesekara", "customer@bookmywash.lk", "0771234567"],
  ["Hasitha Ranasinghe", "hasitha@example.lk", "0712345678"],
  ["Sanduni Peiris", "sanduni@example.lk", "0763456789"],
  ["Ravindu Karunaratne", "ravindu@example.lk", "0754567890"],
  ["Tharushi Mendis", "tharushi@example.lk", "0705678901"],
  ["Janith Abeysekera", "janith@example.lk", "0776789012"],
  ["Nethmi Samarasinghe", "nethmi@example.lk", "0717890123"],
  ["Avishka Gunasekara", "avishka@example.lk", "0768901234"],
  ["Dinithi Weerasinghe", "dinithi@example.lk", "0759012345"],
  ["Sahan Liyanage", "sahan@example.lk", "0770123456"],
  ["Imesha Kodikara", "imesha@example.lk", "0711122334"],
  ["Pasindu Rathnayake", "pasindu@example.lk", "0762233445"],
  ["Kavindi Senaratne", "kavindi@example.lk", "0753344556"],
  ["Chathura Edirisinghe", "chathura@example.lk", "0704455667"],
  ["Malsha Hettiarachchi", "malsha@example.lk", "0775566778"],
  ["Yasiru Amarasekara", "yasiru@example.lk", "0716677889"],
  ["Shenali Dias", "shenali@example.lk", "0767788990"],
  ["Ishan Kulathunga", "ishan@example.lk", "0758899001"],
  ["Rashmi Wanigasekara", "rashmi@example.lk", "0709900112"],
  ["Mihiran Jayawardena", "mihiran@example.lk", "0770011223"],
];

const VEHICLES: [string, string, string][] = [
  ["CAR", "Toyota", "Aqua"], ["CAR", "Honda", "Vezel"], ["CAR", "Suzuki", "Wagon R"], ["CAR", "Toyota", "Axio"],
  ["CAR", "Honda", "Civic"], ["CAR", "Nissan", "Leaf"], ["CAR", "BMW", "320d"], ["CAR", "Mercedes-Benz", "C200"],
  ["SUV", "Toyota", "Land Cruiser Prado"], ["SUV", "Mitsubishi", "Montero Sport"], ["SUV", "Honda", "CR-V"], ["SUV", "Kia", "Sportage"],
  ["VAN", "Toyota", "KDH HiAce"], ["VAN", "Toyota", "Noah"], ["MOTORCYCLE", "Honda", "Dio"], ["MOTORCYCLE", "Yamaha", "FZ"],
  ["MOTORCYCLE", "Bajaj", "Pulsar 150"], ["OTHER", "Toyota", "Hilux Double Cab"],
];
const PROVINCES = ["WP", "CP", "SP", "NW"];
const plate = () => `${pick(PROVINCES)} ${pick(["CA", "CB", "KD", "CAR", "BHK", "CBH", "PH"])}-${int(1000, 9999)}`;

const STAFF_ROLES = ["Senior Detailer", "Wash Technician", "Ceramic Specialist", "Interior Specialist", "Shift Supervisor", "Polishing Technician"];
const STAFF_NAMES = ["Nuwan", "Pradeep", "Suresh", "Gayan", "Asanka", "Roshan", "Thilina", "Dinesh", "Lakmal", "Ruwan", "Saman", "Chamara", "Buddhika", "Isuru", "Kelum", "Mahesh", "Rohan", "Prasanna", "Sajith", "Upul"];
const STAFF_SURNAMES = ["Silva", "Perera", "Fernando", "Jayasuriya", "Kumara", "Bandara", "Rathnayake", "Weerakoon", "Ekanayake", "Wijeratne"];

const REVIEW_TEXTS: [number, string][] = [
  [5, "Absolutely spotless! The foam wash and interior vacuum were done with real attention to detail. Booking through BookMyWash was effortless."],
  [5, "Best ceramic job I've seen in Colombo. Water just flies off the paint now. Worth every rupee."],
  [5, "Arrived on time and my car was ready exactly when promised. Staff were polite and showed me the before/after photos."],
  [4, "Great wash and friendly team. Waiting area could use a bit more seating, but the result was excellent."],
  [5, "They removed swirl marks I thought were permanent. My 6-year-old Vezel looks brand new."],
  [4, "Good value for money. Express wash took about 35 minutes. Will be back."],
  [5, "Interior deep clean got rid of all the stains from my kids. Smells fresh and looks factory new."],
  [3, "Wash was decent but I had to wait 20 minutes past my slot. Result was fine though."],
  [5, "Professional team, clean premises and transparent pricing. Highly recommend for SUVs."],
  [4, "Engine bay looks amazing. Took slightly longer than estimated but quality was top notch."],
  [5, "My go-to place every two weeks. Consistent quality and the online slots make it so easy."],
  [4, "Nice hand wax finish, deep gloss. Parking is a little tight on weekends."],
];

async function main() {
  console.log("🧹 Clearing database...");
  const tables = [
    "emailLog", "supportTicket", "cmsContent", "platformSetting", "commissionRecord", "notification", "favourite", "coupon",
    "review", "refund", "payment", "bookingService", "booking", "blockedSlot", "payout", "employee", "service",
    "shopImage", "shop", "serviceCategory", "vehicle", "shopOwner", "customerProfile", "user",
  ] as const;
  for (const t of tables) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma as any)[t].deleteMany();
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  console.log("⚙️  Settings & categories...");
  await prisma.platformSetting.createMany({
    data: [
      { key: "commission_rate", value: "10" },
      { key: "cancellation_window_hours", value: "2" },
      { key: "support_email", value: "support@bookmywash.lk" },
      { key: "support_phone", value: "+94 11 777 9274" },
    ],
  });

  const catMap: Record<string, string> = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const row = await prisma.serviceCategory.create({
      data: { name: c.name, slug: c.slug, description: c.description, imageUrl: c.image, icon: c.icon, sortOrder: i },
    });
    catMap[c.slug] = row.id;
  }

  console.log("👤 Users...");
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const ownerHash = await bcrypt.hash("Owner@123", 10);
  const custHash = await bcrypt.hash("Customer@123", 10);

  await prisma.user.create({
    data: {
      name: "Platform Admin", email: "admin@bookmywash.lk", phone: "0117779274", passwordHash: adminHash,
      role: "SUPER_ADMIN", referralCode: "ADMIN0001",
    },
  });

  const customers: { id: string; name: string; phone: string; vehicles: { id: string; summary: string; type: string }[] }[] = [];
  for (const [i, [name, email, phone]] of CUSTOMERS.entries()) {
    const createdAt = addDays(today, -int(5, 300));
    const u = await prisma.user.create({
      data: {
        name, email, phone, passwordHash: custHash, role: "CUSTOMER", referralCode: referral(name), createdAt,
        avatarUrl: i < 10 ? `/images/people/p${i + 1}.jpg` : null,
        status: i === 17 ? "SUSPENDED" : "ACTIVE",
        customerProfile: { create: { defaultCity: pick(["Colombo", "Nugegoda", "Dehiwala", "Kandy", "Galle", "Negombo"]) } },
      },
    });
    const vehicles = [];
    const vCount = i === 0 ? 3 : int(1, 2);
    for (let v = 0; v < vCount; v++) {
      const [type, make, model] = i === 0 ? ([["CAR", "Honda", "Vezel"], ["SUV", "Toyota", "Land Cruiser Prado"], ["MOTORCYCLE", "Yamaha", "FZ"]] as [string, string, string][])[v] : pick(VEHICLES);
      const plateNumber = plate();
      const veh = await prisma.vehicle.create({
        data: { userId: u.id, type, make, model, plateNumber, year: int(2012, 2025), color: pick(["White", "Black", "Silver", "Pearl White", "Grey", "Blue", "Red"]) },
      });
      vehicles.push({ id: veh.id, type, summary: `${make} ${model} (${plateNumber})` });
    }
    customers.push({ id: u.id, name, phone, vehicles });
  }

  console.log("🏪 Shops, services & employees...");
  const shopRecords: { id: string; status: string; bays: number; hours: ReturnType<typeof H>; services: { id: string; name: string; price: number; dur: number; vt: string[]; addons: typeof ADDONS }[]; employees: string[]; commission: number; ownerUserId: string }[] = [];

  for (const [si, s] of SHOPS.entries()) {
    const ownerUser = await prisma.user.create({
      data: {
        name: s.owner, email: s.ownerEmail, phone: `07${int(10000000, 99999999)}`, passwordHash: ownerHash, role: "SHOP_OWNER",
        referralCode: referral(s.owner), status: s.status === "SUSPENDED" ? "ACTIVE" : "ACTIVE",
        createdAt: addDays(today, -int(60, 400)),
        shopOwner: { create: { businessRegNo: s.regNo, nicNumber: `${int(196000000, 199999999)}V` } },
      },
      include: { shopOwner: true },
    });
    const shop = await prisma.shop.create({
      data: {
        ownerId: ownerUser.shopOwner!.id, name: s.name, slug: s.slug, description: s.description,
        coverImageUrl: s.cover, logoUrl: null, phone: s.phone, email: s.ownerEmail, address: s.address,
        city: s.city, district: s.district, latitude: s.lat, longitude: s.lng,
        openingHoursJson: JSON.stringify(s.hours), facilitiesJson: JSON.stringify(s.facilities),
        status: s.status, rejectionReason: s.rejection ?? null, isFeatured: !!s.featured, isVerified: !!s.verified,
        commissionRate: s.commission ?? null, bayCount: s.bays,
        documentsJson: JSON.stringify([
          { name: "Business Registration Certificate.pdf", type: "BR", uploadedAt: ymd(addDays(today, -30)) },
          { name: "Owner NIC (front & back).pdf", type: "NIC", uploadedAt: ymd(addDays(today, -30)) },
        ]),
        createdAt: s.status === "PENDING" ? addDays(today, -int(1, 4)) : addDays(today, -int(120, 380) + si * 7),
        images: { create: [s.cover, ...s.gallery].map((url, i) => ({ url, sortOrder: i, caption: i === 0 ? "Storefront" : null })) },
      },
    });

    const services = [];
    for (const catSlug of s.services) {
      const tpl = SERVICE_TEMPLATES.find((t) => t.cat === catSlug)!;
      const price = Math.round((tpl.price * s.mult) / 100) * 100;
      const addons = ADDONS.filter(() => rand() > 0.45).slice(0, 3);
      const svc = await prisma.service.create({
        data: {
          shopId: shop.id, categoryId: catMap[catSlug], name: tpl.name, description: tpl.desc,
          priceLkr: price, durationMinutes: tpl.dur, imageUrl: CATEGORIES.find((c) => c.slug === catSlug)!.image,
          vehicleTypesJson: JSON.stringify(tpl.vt), addonsJson: JSON.stringify(addons), isActive: true,
          isFeatured: rand() > 0.7,
        },
      });
      services.push({ id: svc.id, name: tpl.name, price, dur: tpl.dur, vt: tpl.vt, addons });
    }

    const employees = [];
    const staffCount = s.status === "APPROVED" ? int(3, 5) : 1;
    for (let e = 0; e < staffCount; e++) {
      const emp = await prisma.employee.create({
        data: {
          shopId: shop.id,
          name: `${pick(STAFF_NAMES)} ${pick(STAFF_SURNAMES)}`,
          role: e === 0 ? "Shift Supervisor" : pick(STAFF_ROLES),
          phone: `07${int(10000000, 99999999)}`,
          avatarUrl: null,
          serviceIdsJson: JSON.stringify(services.filter(() => rand() > 0.3).map((x) => x.id)),
          workingHoursJson: JSON.stringify(s.hours),
          isAvailable: rand() > 0.1,
        },
      });
      employees.push(emp.id);
    }
    shopRecords.push({ id: shop.id, status: s.status, bays: s.bays, hours: s.hours, services, employees, commission: s.commission ?? 10, ownerUserId: ownerUser.id });
  }

  console.log("📅 Bookings, payments & reviews...");
  const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
  let bookingCount = 0;
  const ratingAgg: Record<string, { sum: number; n: number }> = {};

  for (const shop of shopRecords.filter((s) => s.status === "APPROVED" || s.status === "SUSPENDED")) {
    const popularity = shop.bays;
    for (let offset = -180; offset <= 14; offset++) {
      const date = addDays(today, offset);
      const dk = dayKeys[date.getDay()];
      const h = shop.hours[dk];
      if (h.closed) continue;
      // Growth trend: more bookings in recent months
      const growth = 0.35 + ((offset + 180) / 194) * 0.9;
      const target = Math.round((rand() * popularity * 1.1 + 0.3) * growth * (offset > 0 ? 0.6 : 1));
      const occupancy = new Array(24 * 60).fill(0);
      const openM = toMin(h.open), closeM = toMin(h.close);
      for (let b = 0; b < target; b++) {
        const customer = pick(customers.filter((c) => c.id));
        const vehicle = pick(customer.vehicles);
        const eligible = shop.services.filter((s) => s.vt.includes(vehicle.type));
        if (!eligible.length) continue;
        const svc = pick(eligible);
        const addon = svc.addons.length && rand() > 0.6 ? pick(svc.addons) : null;
        const dur = svc.dur + (addon?.durationMinutes ?? 0);
        const slotStarts: number[] = [];
        for (let m = openM; m + dur <= closeM; m += 30) slotStarts.push(m);
        if (!slotStarts.length) continue;
        let start = -1;
        for (let attempt = 0; attempt < 6; attempt++) {
          const cand = pick(slotStarts);
          let okSlot = true;
          for (let m = cand; m < cand + dur; m++) if (occupancy[m] >= shop.bays) { okSlot = false; break; }
          if (okSlot) { start = cand; break; }
        }
        if (start < 0) continue;
        for (let m = start; m < start + dur; m++) occupancy[m]++;

        const subtotal = svc.price + (addon?.priceLkr ?? 0);
        const discount = rand() > 0.88 ? Math.round(subtotal * 0.1) : 0;
        const total = subtotal - discount;
        const commissionLkr = Math.round((total * shop.commission) / 100);
        let status: string; let paymentStatus: string;
        const method = pick(["CARD", "PAY_AT_SHOP", "PAY_AT_SHOP", "BANK_TRANSFER", "CARD"]);
        if (offset < 0) {
          const r = rand();
          status = r < 0.84 ? "COMPLETED" : r < 0.95 ? "CANCELLED" : "NO_SHOW";
          paymentStatus = status === "COMPLETED" ? "PAID" : status === "CANCELLED" && method === "CARD" ? "REFUNDED" : "PENDING";
          if (status === "NO_SHOW") paymentStatus = method === "CARD" ? "PAID" : "PENDING";
        } else if (offset === 0) {
          status = start + dur < now.getHours() * 60 ? "COMPLETED" : pick(["CONFIRMED", "CONFIRMED", "IN_PROGRESS", "PENDING"]);
          paymentStatus = status === "COMPLETED" || method === "CARD" ? "PAID" : "PENDING";
        } else {
          status = rand() > 0.35 ? "CONFIRMED" : "PENDING";
          paymentStatus = method === "CARD" ? "PAID" : "PENDING";
        }
        const ref = bookingRef();
        const createdAt = addDays(date, -int(1, 10));
        const booking = await prisma.booking.create({
          data: {
            bookingRef: ref, customerId: customer.id, shopId: shop.id, vehicleId: vehicle.id,
            vehicleSummary: `${vehicle.type === "MOTORCYCLE" ? "Motorcycle" : vehicle.type === "SUV" ? "SUV" : vehicle.type === "VAN" ? "Van" : vehicle.type === "OTHER" ? "Other" : "Car"} · ${vehicle.summary}`,
            employeeId: shop.employees.length ? pick(shop.employees) : null,
            appointmentDate: ymd(date), startTime: toTime(start), endTime: toTime(start + dur),
            status, paymentStatus, paymentMethod: method,
            subtotalLkr: subtotal, discountLkr: discount, totalLkr: total, commissionRate: shop.commission,
            commissionLkr, shopEarningsLkr: total - commissionLkr,
            couponCode: discount ? "WELCOME10" : null,
            cancellationReason: status === "CANCELLED" ? pick(["Change of plans", "Vehicle not available", "Booked by mistake", "Weather conditions"]) : null,
            qrData: `BOOKMYWASH:${ref}`,
            createdAt, updatedAt: createdAt,
            services: {
              create: [
                { serviceId: svc.id, serviceName: svc.name, priceLkr: svc.price, durationMinutes: svc.dur },
                ...(addon ? [{ serviceId: svc.id, serviceName: addon.name, priceLkr: addon.priceLkr, durationMinutes: addon.durationMinutes, isAddon: true }] : []),
              ],
            },
          },
        });
        bookingCount++;
        if (paymentStatus === "PAID" || paymentStatus === "REFUNDED") {
          await prisma.payment.create({
            data: { bookingId: booking.id, amountLkr: total, method, status: "PAID", transactionRef: `TXN-${ref.slice(4)}-${int(100, 999)}`, paidAt: createdAt },
          });
        }
        if (paymentStatus === "REFUNDED") {
          await prisma.refund.create({ data: { bookingId: booking.id, amountLkr: total, reason: "Customer cancelled within policy window", status: "PROCESSED", createdAt: addDays(createdAt, 1) } });
        }
        if (status === "COMPLETED" && rand() > 0.45) {
          const [rating, comment] = pick(REVIEW_TEXTS);
          const adj = shop.commission === 8 && rand() > 0.6 ? Math.max(3, rating - 1) : rating;
          await prisma.review.create({
            data: {
              bookingId: booking.id, customerId: customer.id, shopId: shop.id, rating: adj, comment,
              ownerReply: rand() > 0.7 ? "Thank you for choosing us! We look forward to seeing you again." : null,
              createdAt: addDays(date, int(0, 2)),
            },
          });
          ratingAgg[shop.id] ??= { sum: 0, n: 0 };
          ratingAgg[shop.id].sum += adj;
          ratingAgg[shop.id].n++;
        }
      }
    }
  }

  for (const [shopId, agg] of Object.entries(ratingAgg)) {
    await prisma.shop.update({
      where: { id: shopId },
      data: { ratingAvg: Math.round((agg.sum / agg.n) * 10) / 10, reviewCount: agg.n },
    });
  }

  console.log("💸 Payouts...");
  for (const shop of shopRecords.filter((s) => s.status === "APPROVED")) {
    for (let m = 5; m >= 0; m--) {
      const start = new Date(today.getFullYear(), today.getMonth() - m, 1);
      const end = new Date(today.getFullYear(), today.getMonth() - m + 1, 0);
      const agg = await prisma.booking.aggregate({
        where: { shopId: shop.id, status: "COMPLETED", paymentStatus: "PAID", appointmentDate: { gte: ymd(start), lte: ymd(end) } },
        _sum: { shopEarningsLkr: true },
      });
      const amount = agg._sum.shopEarningsLkr ?? 0;
      if (!amount) continue;
      await prisma.payout.create({
        data: {
          shopId: shop.id, amountLkr: amount, periodStart: ymd(start), periodEnd: ymd(end),
          status: m === 0 ? "PENDING" : m === 1 ? "PROCESSING" : "PAID",
          reference: m > 1 ? `PO-${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, "0")}-${int(1000, 9999)}` : null,
          paidAt: m > 1 ? addDays(end, 5) : null, createdAt: addDays(end, 1),
        },
      });
    }
  }

  console.log("🎟️  Coupons, CMS, notifications...");
  await prisma.coupon.createMany({
    data: [
      { code: "WELCOME10", description: "10% off your first booking", discountType: "PERCENTAGE", discountValue: 10, minOrderLkr: 1000, maxUses: 1000, usedCount: 142, expiresAt: addDays(today, 180) },
      { code: "SHINE500", description: "LKR 500 off orders above LKR 4,000", discountType: "FIXED", discountValue: 500, minOrderLkr: 4000, maxUses: 500, usedCount: 87, expiresAt: addDays(today, 60) },
      { code: "NEWYEAR2027", description: "New Year special — 20% off detailing", discountType: "PERCENTAGE", discountValue: 20, minOrderLkr: 8000, maxUses: 300, usedCount: 24, expiresAt: addDays(today, 21) },
      { code: "MONSOON15", description: "15% off — expired monsoon promo", discountType: "PERCENTAGE", discountValue: 15, minOrderLkr: 0, maxUses: 200, usedCount: 200, expiresAt: addDays(today, -40), isActive: false },
    ],
  });

  await prisma.cmsContent.createMany({
    data: [
      { type: "BANNER", title: "New Year Shine — 20% off detailing", subtitle: "Use code NEWYEAR2027 on any detailing service above LKR 8,000.", content: "NEWYEAR2027", imageUrl: "/images/services/full-detailing.jpg", sortOrder: 0, metadataJson: JSON.stringify({ cta: "/explore?category=full-vehicle-detailing" }) },
      { type: "BANNER", title: "First wash? Save 10%", subtitle: "New to BookMyWash? Enjoy 10% off your first booking with WELCOME10.", content: "WELCOME10", imageUrl: "/images/services/premium-wash.jpg", sortOrder: 1, metadataJson: JSON.stringify({ cta: "/explore" }) },
      { type: "BANNER", title: "Ceramic season is here", subtitle: "Protect your paint from the monsoon with a 9H ceramic coating.", content: "SHINE500", imageUrl: "/images/services/ceramic-coating.jpg", sortOrder: 2, metadataJson: JSON.stringify({ cta: "/explore?category=ceramic-coating" }) },
      { type: "TESTIMONIAL", title: "Amaya Wijesekara", subtitle: "Honda Vezel owner · Colombo", content: "I used to waste Saturday mornings waiting in car wash queues. Now I book a slot in seconds, and my car is ready when I arrive. Game changer.", imageUrl: "/images/people/p1.jpg", sortOrder: 0 },
      { type: "TESTIMONIAL", title: "Hasitha Ranasinghe", subtitle: "Land Cruiser Prado · Kandy", content: "Being able to compare prices and actually see photos of the shops before booking gave me a lot of confidence. The ceramic job was flawless.", imageUrl: "/images/people/p2.jpg", sortOrder: 1 },
      { type: "TESTIMONIAL", title: "Sanduni Peiris", subtitle: "Toyota Aqua · Nugegoda", content: "Super clean interface, transparent prices and instant confirmation with a QR code. I've booked over ten washes through BookMyWash.", imageUrl: "/images/people/p3.jpg", sortOrder: 2 },
      { type: "TESTIMONIAL", title: "Ravindu Karunaratne", subtitle: "Fleet manager · Negombo", content: "We manage 14 airport vans and BookMyWash makes scheduling washes across shops painless. Loyalty points are a nice bonus.", imageUrl: "/images/people/p4.jpg", sortOrder: 3 },
      { type: "FAQ", title: "How do I book a car wash on BookMyWash?", content: "Search by location or service, open a shop's profile to compare services and photos, then pick your vehicle, service, date and an available time slot. You'll get instant confirmation with a booking reference and QR code.", sortOrder: 0 },
      { type: "FAQ", title: "Do I need an account to browse shops?", content: "No. You can explore shops, services, photos and reviews without signing in. You'll only be asked to log in or create a free account when you confirm a booking.", sortOrder: 1 },
      { type: "FAQ", title: "Can I cancel or reschedule my booking?", content: "Yes. You can cancel or reschedule free of charge up to 2 hours before your appointment from your dashboard. Card payments for cancelled bookings are refunded automatically.", sortOrder: 2 },
      { type: "FAQ", title: "What payment methods are accepted?", content: "You can pay online by card, pay at the shop (cash, card or QR), or by bank transfer. Your payment status is always visible on your booking.", sortOrder: 3 },
      { type: "FAQ", title: "How are shops verified?", content: "Every partner submits business registration and owner identification documents. Our team reviews each application before the shop becomes publicly visible. Verified shops display a blue badge.", sortOrder: 4 },
      { type: "FAQ", title: "How do loyalty points work?", content: "You earn 1 point for every LKR 100 spent on completed bookings. Points can be redeemed at checkout (1 point = LKR 1) for up to 20% of your booking subtotal.", sortOrder: 5 },
      { type: "FAQ", title: "I own a car wash. How do I join?", content: "Click 'Become a Partner', complete the multi-step registration with your business details, photos and services. Once approved, you get your own storefront and business dashboard.", sortOrder: 6 },
      ...["Colombo", "Nugegoda", "Dehiwala", "Maharagama", "Mount Lavinia", "Kandy", "Galle", "Negombo", "Kurunegala"].map((c, i) => ({ type: "CITY", title: c, content: c, sortOrder: i })),
    ],
  });

  const demo = customers[0];
  const approvedShops = shopRecords.filter((s) => s.status === "APPROVED");
  for (const s of approvedShops.slice(0, 4)) {
    await prisma.favourite.create({ data: { userId: demo.id, shopId: s.id } });
  }
  const pts = await prisma.booking.aggregate({ where: { customerId: demo.id, status: "COMPLETED" }, _sum: { totalLkr: true } });
  await prisma.user.update({ where: { id: demo.id }, data: { loyaltyPoints: Math.floor((pts._sum.totalLkr ?? 0) / 100) + 250 } });
  await prisma.notification.createMany({
    data: [
      { userId: demo.id, title: "Welcome to BookMyWash 🎉", message: "Your account is ready. Use code WELCOME10 for 10% off your first booking.", type: "OFFER", link: "/explore" },
      { userId: demo.id, title: "New Year Shine offer", message: "Get 20% off detailing services with NEWYEAR2027 — valid for 3 weeks.", type: "OFFER", link: "/explore?category=full-vehicle-detailing" },
      { userId: demo.id, title: "Referral bonus credited", message: "You received 250 loyalty points for referring a friend.", type: "SYSTEM", isRead: true },
    ],
  });
  for (const s of shopRecords) {
    await prisma.notification.create({
      data: { userId: s.ownerUserId, title: "Welcome to the BookMyWash partner network", message: s.status === "APPROVED" ? "Your shop is live. Keep your services and opening hours up to date to maximise bookings." : "Your application is under review. We'll notify you once it's processed.", type: "SYSTEM" },
    });
  }

  await prisma.commissionRecord.createMany({
    data: [
      { scope: "GLOBAL", previousRate: 12, newRate: 10, changedBy: "Platform Admin", createdAt: addDays(today, -150) },
      { scope: "SHOP", shopId: shopRecords[0].id, previousRate: 10, newRate: 12, changedBy: "Platform Admin", createdAt: addDays(today, -90) },
      { scope: "SHOP", shopId: shopRecords[3].id, previousRate: 10, newRate: 8, changedBy: "Platform Admin", createdAt: addDays(today, -60) },
    ],
  });

  await prisma.supportTicket.createMany({
    data: [
      { name: "Hasitha Ranasinghe", email: "hasitha@example.lk", subject: "Refund status", message: "I cancelled a card booking yesterday. When will I receive my refund?", status: "OPEN" },
      { name: "Tharushi Mendis", email: "tharushi@example.lk", subject: "Shop was closed", message: "I arrived for my appointment but the shop said they were fully booked.", status: "RESOLVED" },
    ],
  });

  console.log(`✅ Seed complete: ${shopRecords.length} shops, ${customers.length} customers, ${bookingCount} bookings.`);
  console.log("   Admin:    admin@bookmywash.lk / Admin@123");
  console.log("   Owner:    owner@bookmywash.lk / Owner@123");
  console.log("   Customer: customer@bookmywash.lk / Customer@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
