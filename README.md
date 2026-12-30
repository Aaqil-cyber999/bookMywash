# BookMyWash — Vehicle Washing & Detailing Marketplace

Sri Lanka's multi-vendor vehicle washing and detailing marketplace built with **Next.js**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma**, and **Zod**.

## Features

- **Customer Marketplace**: Cinematic homepage, Airbnb/Fresha-style `/explore` discovery page with sticky map & filters modal, 12 service categories, individual shop profiles, multi-step booking with real-time bay availability & QR code confirmation.
- **Role-Based Dashboards**:
  - Customer dashboard (`/account`)
  - Partner / Shop Owner dashboard (`/partner/dashboard`) + direct WhatsApp/phone onboarding (`/partner/register`)
  - Super Admin dashboard (`/admin`) with approvals, commissions, payouts, coupons, CMS & CSV reports.

## Local Setup

```bash
npm install
npm run setup   # generates Prisma client, pushes schema & seeds Sri Lankan sample data
npm run dev
```

### Demo Accounts
- **Customer**: `customer@bookmywash.lk` / `Customer@123`
- **Shop Owner**: `owner@bookmywash.lk` / `Owner@123`
- **Super Admin**: `admin@bookmywash.lk` / `Admin@123`

## Deployment Note (GitHub Pages vs Full-Stack Hosting)

**GitHub Pages** only hosts static HTML/CSS/JS files — it cannot run Next.js API routes, authentication cookies, or a Prisma database. To deploy the full working BookMyWash app:

1. Push this repo to GitHub (already configured at `origin`).
2. Deploy on **Vercel**, **Railway**, or **Render** (free tiers available).
3. Switch `provider = "postgresql"` in `prisma/schema.prisma`, set `DATABASE_URL` and `JWT_SECRET`, and run `npm run setup`.
