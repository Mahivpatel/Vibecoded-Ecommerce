# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 e-commerce application for computer hardware/parts, using:
- **Next.js 16** with App Router
- **Prisma** with PostgreSQL for database
- **NextAuth v5** (beta) for authentication with credentials provider
- **Zustand** for client-side state management (guest cart)
- **Cashfree** for payment processing (sandbox mode)
- **Tailwind CSS v4** for styling
- **React Hook Form + Zod** for form validation

## Key Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint      # Run ESLint
npx prisma db push      # Push schema changes to database
npx prisma generate    # Generate Prisma client
npx prisma db seed     # Seed database with sample data
```

## Architecture

### Route Groups (App Router)
- `(store)` - Customer-facing store pages (products, cart, checkout, orders)
- `(admin)` - Admin dashboard (products management, orders)
- `(auth)` - Authentication pages (login, signup)
- `api/` - API routes for auth and Cashfree payment integration

### Data Flow Patterns
1. **Server Actions** (`actions/`) - Used for mutations like `addToCart`
2. **API Routes** (`app/api/`) - Used for Cashfree payment flow (requires request/response pattern for frontend SDK)
3. **Client State** (`store/`) - Zustand store for guest cart (persisted to localStorage)

### Authentication
- Credentials-based auth using NextAuth v5 with JWT strategy
- Role-based access: `USER` and `ADMIN` roles in Prisma schema
- Session available via `auth()` on server, `useSession()` on client

### Database Models
Key models: `User`, `Product`, `Category`, `Order`, `OrderItem`, `Cart`, `CartItem`, `Review`
- Products have `images`, `specs`, and `tags` as related models
- Orders track `cashfreeOrderId` for payment reconciliation

### Cart System
- **Guest users**: Zustand store (`useGuestCartStore`) persisted in localStorage
- **Authenticated users**: Database-backed cart via Prisma (`lib/cart.ts`)
- Cart merges into database on login (handled in `addToCart` server action)

### Payment Flow
1. `POST /api/cashfree/create-order` - Creates order in DB + Cashfree session
2. Frontend uses Cashfree JS SDK for checkout
3. `GET /payment/success` - Verifies payment via `/api/cashfree/verify-payment`

## Important Files

- `auth.ts` - NextAuth configuration with credentials provider
- `lib/prisma.ts` - Prisma client singleton (prevents hot-reload issues)
- `lib/cashfree.ts` - Cashfree API helper headers
- `lib/cart.ts` - Database cart operations
- `lib/validators.ts` - Zod schemas for form validation
- `prisma/schema.prisma` - Database schema with enums for `Role` and `OrderStatus`
- `prisma/seed.ts` - Generates 1000 sample products with faker

## Environment Variables

Required in `.env`:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Session encryption secret
- `CASHFREE_APP_ID` / `CASHFREE_SECRET_KEY` - Cashfree sandbox credentials
- `NEXT_PUBLIC_BASE_URL` - App URL for Cashfree return_url