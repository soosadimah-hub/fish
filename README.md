# Kerala Fish Delivery Management System 🐟

A production-ready fish delivery management system built for Kerala's fresh fish market. Manage customers, products, orders, deliveries, payments, and reports — all in one beautiful, responsive application.

## Features

- **Multi-role Access** — Admin, Delivery Boy, and Customer portals
- **Customer Management** — Full CRUD with GPS location and order history
- **Product Catalog** — Kerala fish categories with Malayalam names, images, and stock tracking
- **Order & Cart** — Real-time billing, tax, discounts, and invoice generation
- **Payment** — Cash, UPI, QR code payments (Google Pay, PhonePe, Paytm)
- **Delivery Management** — Route optimization, live tracking, OTP verification
- **Reports & Analytics** — Sales, profit, inventory reports with PDF/Excel export
- **Modern UI** — Glassmorphism design, dark/light mode, PWA support
- **Multi-language** — English, Malayalam, Tamil (planned)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, React Router, React Query, Framer Motion |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Auth | JWT with Role-Based Access Control |
| Maps | Google Maps API |
| Charts | Recharts |

## Project Structure

```
fish/
├── backend/                 # Express.js API server
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema (15 tables)
│   │   └── seed.ts          # Sample data
│   ├── src/
│   │   ├── config/          # App configuration
│   │   ├── middleware/      # Auth, upload, rate limiting
│   │   ├── routes/          # API route definitions
│   │   ├── controllers/     # (per module)
│   │   ├── services/        # (per module)
│   │   └── utils/           # (per module)
│   └── uploads/             # Local image storage
├── frontend/                # React SPA
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── layouts/         # Admin, Delivery, Customer layouts
│   │   ├── context/         # Theme & Auth context
│   │   ├── services/        # API client
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Helpers
│   └── public/              # Static assets
├── README.md
└── INSTALLATION.md
```

## Quick Start

See [INSTALLATION.md](./INSTALLATION.md) for detailed setup instructions.

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

**Default Login:** `admin@keralafish.com` / `Admin@123`

## Development Modules

| # | Module | Status |
|---|--------|--------|
| 1 | Project Foundation & Database | ✅ Complete |
| 2 | Authentication & Login | ✅ Complete |
| 3 | Customers Management | ✅ Complete |
| 4 | Products & Categories | ✅ Complete |
| 5 | Orders & Cart | ✅ Complete |
| 6 | Payments | 🔲 Pending |
| 7 | Delivery Management | 🔲 Pending |
| 8 | Dashboard & Reports | 🔲 Pending |
| 9 | Settings & Notifications | 🔲 Pending |

## API Documentation

See [backend/API.md](./backend/API.md) for the complete API endpoint reference.

## Database Schema

15 tables: Users, Customers, Categories, Products, Orders, Order Items, Payments, Delivery Boys, Delivery Assignments, Settings, Expenses, Stock History, Notifications, Reports, Audit Logs.

## License

Private — All rights reserved.
