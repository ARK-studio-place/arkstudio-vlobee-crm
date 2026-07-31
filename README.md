# Vlobee Mobile Store (Next.js + Prisma)

Production-ready, mobile-first eCommerce MVP for a mobile phone shop.

## Features

### Public storefront
- Home page with hero and featured products
- Product listing with search, brand filter, price range, and sorting
- Product details with specs, images, stock, and add-to-cart
- Cart management (update/remove)
- COD checkout and order confirmation with order number

### Admin dashboard (protected)
- Admin login (seeded account)
- Product CRUD (including multiple image URLs)
- Order list, order details, and status updates (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`)

### Tech stack
- Next.js (App Router) + TypeScript
- Prisma ORM + SQLite
- Zod validation
- JWT cookie auth for admin routes

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
```

3. Run migrations:
```bash
npm run db:migrate
```

4. Seed database:
```bash
npm run db:seed
```

5. Start dev server:
```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Create `.env` with:

```env
DATABASE_URL="file:./dev.db"
ADMIN_JWT_SECRET="change-this-to-a-long-random-secret"
```

## Seeded admin credentials

- Email: `admin@vlobee.com`
- Password: `Admin@123`

Login at: `http://localhost:3000/admin/login`

## Test the order flow

1. Visit `/products`
2. Open a product and add to cart
3. Go to `/cart` and proceed to checkout
4. Submit checkout form (COD)
5. Verify order appears in `/admin/orders`

## Scripts

- `npm run dev` – run app
- `npm run build` – production build
- `npm run lint` – lint code
- `npm run db:migrate` – run Prisma migration
- `npm run db:seed` – seed sample data and admin
