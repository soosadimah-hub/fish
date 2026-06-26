# Installation Guide — Kerala Fish Delivery System

## Prerequisites

Before you begin, ensure you have the following installed:

| Software | Version | Download |
|----------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| PostgreSQL | 14+ | https://www.postgresql.org/download |
| npm | 9+ | Comes with Node.js |
| Git | Latest | https://git-scm.com |

Optional:
- **Google Maps API Key** — For map and route features
- **Cloudinary Account** — For cloud image storage (future)

---

## Step 1: Clone & Setup

```bash
cd fish
```

---

## Step 2: PostgreSQL Database Setup

### Create Database

Open PostgreSQL (psql or pgAdmin) and run:

```sql
CREATE DATABASE kerala_fish_delivery;
CREATE USER fish_admin WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE kerala_fish_delivery TO fish_admin;
```

### Configure Connection

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and update the database URL:

```env
DATABASE_URL="postgresql://fish_admin:your_password@localhost:5432/kerala_fish_delivery?schema=public"
```

Also update:
```env
JWT_SECRET=generate-a-strong-random-secret-here
JWT_REFRESH_SECRET=generate-another-strong-secret-here
```

---

## Step 3: Backend Setup

```bash
cd backend
npm install
```

### Generate Prisma Client & Push Schema

```bash
npx prisma generate
npx prisma db push
```

### Seed Sample Data

```bash
npm run db:seed
```

This creates:
- Admin user: `admin@keralafish.com` / `Admin@123`
- 2 Delivery boys
- 1 Customer user
- 15 fish categories
- 12 products
- 5 customers
- 2 sample orders
- Shop settings

### Start Backend Server

```bash
npm run dev
```

Server runs at: **http://localhost:5000**

Verify: http://localhost:5000/api/health

---

## Step 4: Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Step 5: Verify Installation

1. Open http://localhost:5173 — Landing page should load
2. Open http://localhost:5000/api/health — API health check
3. Navigate to http://localhost:5173/login — Login page UI
4. Navigate to http://localhost:5173/admin — Admin dashboard (placeholder data)

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@keralafish.com | Admin@123 |
| Delivery Boy | rajesh@keralafish.com | Admin@123 |
| Customer | customer@example.com | Admin@123 |

> ⚠️ Change these passwords before deploying to production.

---

## Useful Commands

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Create migration |
| `npm run db:seed` | Seed sample data |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

---

## Troubleshooting

### Database connection failed
- Ensure PostgreSQL is running: `pg_isready`
- Verify credentials in `.env`
- Check if database exists: `psql -l`

### Port already in use
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.ts`

### Prisma errors
```bash
npx prisma generate
npx prisma db push --force-reset  # ⚠️ Deletes all data
npm run db:seed
```

### Module not found
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## Production Deployment (Overview)

1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure proper CORS origins
4. Set up SSL/HTTPS
5. Use a process manager (PM2)
6. Configure Nginx reverse proxy
7. Set up automated database backups

---

## Next Steps

After installation, proceed with module development:
- **Module 2:** Authentication & Login (JWT, forgot password, role routing)
