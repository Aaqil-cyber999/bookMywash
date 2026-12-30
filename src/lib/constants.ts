export const SRI_LANKA_CITIES = [
  { name: "Colombo", lat: 6.9271, lng: 79.8612, district: "Colombo" },
  { name: "Nugegoda", lat: 6.8649, lng: 79.8997, district: "Colombo" },
  { name: "Dehiwala", lat: 6.8511, lng: 79.8659, district: "Colombo" },
  { name: "Maharagama", lat: 6.848, lng: 79.9265, district: "Colombo" },
  { name: "Mount Lavinia", lat: 6.8301, lng: 79.8639, district: "Colombo" },
  { name: "Kandy", lat: 7.2906, lng: 80.6337, district: "Kandy" },
  { name: "Galle", lat: 6.0535, lng: 80.221, district: "Galle" },
  { name: "Negombo", lat: 7.2008, lng: 79.8737, district: "Gampaha" },
  { name: "Kurunegala", lat: 7.4863, lng: 80.3647, district: "Kurunegala" },
];

export const VEHICLE_TYPES = [
  { id: "CAR", label: "Car / Sedan", subtitle: "Hatchbacks, sedans & coupes" },
  { id: "SUV", label: "SUV / Crossover", subtitle: "4x4s, crossovers & jeeps" },
  { id: "VAN", label: "Van / MPV", subtitle: "KDH, Noah & family MPVs" },
  { id: "MOTORCYCLE", label: "Motorcycle", subtitle: "Bikes, scooters & superbikes" },
  { id: "OTHER", label: "Other Vehicle", subtitle: "Pickups, cabs & commercial" },
] as const;

export const SHOP_FACILITIES = [
  "Air-Conditioned Lounge",
  "Free Wi-Fi",
  "Specialty Coffee Bar",
  "CCTV Monitored Bays",
  "Foam Cannon Tech",
  "RO Purified Water",
  "Ceramic Curing Booth",
  "Express 30-Min Lane",
  "Covered Parking",
  "Card & QR Payments",
];

export const DEFAULT_OPENING_HOURS = {
  mon: { open: "08:00", close: "19:00", closed: false },
  tue: { open: "08:00", close: "19:00", closed: false },
  wed: { open: "08:00", close: "19:00", closed: false },
  thu: { open: "08:00", close: "19:00", closed: false },
  fri: { open: "08:00", close: "19:00", closed: false },
  sat: { open: "08:00", close: "20:00", closed: false },
  sun: { open: "09:00", close: "17:00", closed: false },
};

export const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
];
