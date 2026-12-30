import { z } from "zod";

const phoneRegex = /^(\+94|0)?7\d{8}$|^(\+94|0)?\d{9}$/;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid Sri Lankan phone number (e.g. 0771234567)"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  referralCode: z.string().trim().optional().or(z.literal("")),
});

const hoursDay = z.object({
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
  closed: z.boolean().optional(),
});

export const openingHoursSchema = z.record(z.string(), hoursDay);

export const partnerRegisterSchema = z.object({
  ownerName: z.string().trim().min(2, "Owner name is required"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid Sri Lankan phone number"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  businessName: z.string().trim().min(3, "Business name is required").max(80),
  businessRegNo: z.string().trim().min(3, "Business registration number is required"),
  nicNumber: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().min(5, "Business address is required"),
  city: z.string().trim().min(2, "City is required"),
  description: z.string().trim().min(30, "Description should be at least 30 characters"),
  latitude: z.coerce.number().min(5.8).max(10, "Coordinates must be within Sri Lanka"),
  longitude: z.coerce.number().min(79.5).max(82, "Coordinates must be within Sri Lanka"),
  openingHours: openingHoursSchema,
  facilities: z.array(z.string()).default([]),
  logoUrl: z.string().optional().or(z.literal("")),
  coverImageUrl: z.string().min(1, "A cover photograph is required"),
  galleryUrls: z.array(z.string()).default([]),
  bayCount: z.coerce.number().int().min(1).max(20).default(2),
  services: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        categoryId: z.string().min(1),
        priceLkr: z.coerce.number().int().min(100),
        durationMinutes: z.coerce.number().int().min(15).max(600),
      })
    )
    .min(1, "Add at least one service"),
});

export const shopUpdateSchema = z.object({
  name: z.string().trim().min(3).max(80).optional(),
  description: z.string().trim().min(30).optional(),
  phone: z.string().trim().regex(phoneRegex, "Invalid phone").optional(),
  email: z.string().trim().email().optional(),
  address: z.string().trim().min(5).optional(),
  city: z.string().trim().min(2).optional(),
  latitude: z.coerce.number().min(5.8).max(10).optional(),
  longitude: z.coerce.number().min(79.5).max(82).optional(),
  openingHours: openingHoursSchema.optional(),
  facilities: z.array(z.string()).optional(),
  logoUrl: z.string().optional().nullable(),
  coverImageUrl: z.string().min(1).optional(),
  isVisible: z.boolean().optional(),
  bayCount: z.coerce.number().int().min(1).max(20).optional(),
});

export const addonSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2),
  priceLkr: z.coerce.number().int().min(0),
  durationMinutes: z.coerce.number().int().min(0).max(240),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required").max(80),
  categoryId: z.string().min(1, "Choose a category"),
  description: z.string().trim().min(10, "Description should be at least 10 characters"),
  priceLkr: z.coerce.number().int().min(100, "Minimum price is LKR 100"),
  durationMinutes: z.coerce.number().int().min(15, "Minimum 15 minutes").max(600),
  imageUrl: z.string().optional().nullable(),
  vehicleTypes: z.array(z.string()).min(1, "Select at least one vehicle type"),
  addons: z.array(addonSchema).default([]),
  isActive: z.boolean().default(true),
});

export const employeeSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  role: z.string().trim().min(2, "Role is required"),
  phone: z.string().trim().optional().or(z.literal("")),
  avatarUrl: z.string().optional().nullable(),
  serviceIds: z.array(z.string()).default([]),
  workingHours: openingHoursSchema.default({}),
  isAvailable: z.boolean().default(true),
});

export const bookingCreateSchema = z.object({
  shopId: z.string().min(1),
  serviceId: z.string().min(1, "Select a service"),
  addonIds: z.array(z.string()).default([]),
  vehicleType: z.enum(["CAR", "SUV", "VAN", "MOTORCYCLE", "OTHER"]),
  vehicleId: z.string().optional().nullable(),
  vehicleMake: z.string().trim().min(1, "Vehicle make is required"),
  vehicleModel: z.string().trim().min(1, "Vehicle model is required"),
  plateNumber: z.string().trim().min(3, "Plate number is required").max(15),
  saveVehicle: z.boolean().default(false),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a date"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Select a time slot"),
  customerName: z.string().trim().min(2, "Name is required"),
  customerPhone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  couponCode: z.string().trim().toUpperCase().optional().or(z.literal("")),
  useLoyaltyPoints: z.boolean().default(false),
  paymentMethod: z.enum(["CARD", "PAY_AT_SHOP", "BANK_TRANSFER"]),
  card: z
    .object({
      number: z.string().regex(/^\d{16}$/, "Card number must be 16 digits"),
      expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY"),
      cvc: z.string().regex(/^\d{3,4}$/, "Invalid CVC"),
      holder: z.string().trim().min(2),
    })
    .optional(),
});

export const vehicleSchema = z.object({
  type: z.enum(["CAR", "SUV", "VAN", "MOTORCYCLE", "OTHER"]),
  make: z.string().trim().min(1, "Make is required"),
  model: z.string().trim().min(1, "Model is required"),
  year: z.coerce.number().int().min(1960).max(2027).optional().nullable(),
  plateNumber: z.string().trim().min(3, "Plate number is required").max(15),
  color: z.string().trim().optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please write at least 10 characters").max(1000),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  defaultCity: z.string().trim().min(2).optional(),
  address: z.string().trim().optional().or(z.literal("")),
  avatarUrl: z.string().optional().nullable(),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(20),
  description: z.string().trim().min(3),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().int().min(1),
  minOrderLkr: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).default(100),
  expiresAt: z.string().min(1),
  isActive: z.boolean().default(true),
});

export const cmsSchema = z.object({
  type: z.enum(["BANNER", "TESTIMONIAL", "FAQ", "CITY"]),
  title: z.string().trim().min(2),
  subtitle: z.string().trim().optional().or(z.literal("")),
  content: z.string().trim().min(2),
  imageUrl: z.string().optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const supportSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(10, "Message should be at least 10 characters"),
});

export function zodErrorMessage(error: z.ZodError): string {
  const first = error.issues[0];
  return first ? first.message : "Invalid input";
}
