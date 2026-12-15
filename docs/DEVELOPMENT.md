# Development status and setup

## Implemented in this initial scaffold
- Next.js responsive public pages: Home, About, Products, category filters, Product detail, Industries, Quality, Resources, Contact, RFQ.
- Node.js Express API with Zod validation and rate limiting for RFQ submission.
- Prisma/PostgreSQL RFQ persistence and reference generation.
- Optional SMTP inquiry notification; RFQ saves regardless of email failure.
- Placeholder admin route explicitly marked as unimplemented.

## Not implemented yet
- Secure Admin Login and RBAC, product CMS, product images from verified client assets, full CRM, quotations PDF, orders and follow-ups, browser testing and production deployment.
- Live IndiaMART, Zoho or WhatsApp API integrations.

## Run locally
1. Install Node.js and Docker Desktop.
2. Copy root .env.example to .env and enter local database configuration. Do not commit .env.
3. Run `docker compose up -d`.
4. Run `npm install` and `npm run db:generate` then `npm run db:push`.
5. Run `npm run dev:api` and `npm run dev:web` in separate terminals.
6. Open http://localhost:3000; API health: http://localhost:4000/health.

**Important:** sample branding/product visuals are conceptual CSS illustrations, not manufacturer photographs. Real client details, quality claims and specifications require verification.
