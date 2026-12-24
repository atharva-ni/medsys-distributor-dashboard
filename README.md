# Medsys: Medicine Distributor Ordering and Fulfilment

A staff dashboard and WhatsApp ordering bot for a medicine distributor. Buyers order by tapping through a WhatsApp menu, and
staff handle everything from approval to billing and dispatch in one place.

## Features

- **WhatsApp ordering**: an [n8n](https://n8n.io) workflow shows the catalogue, takes quantities, applies each buyer's price
  and confirms the order. A buyer can switch to a human at any point.
- **Orders**: list and detail views with live status.
- **WhatsApp inbox**: read conversations and reply as staff.
- **Stock**: medicines and inventory batches.
- **Pricing**: special prices and discounts per distributor.
- **Billing and print queue**: invoices and delivery slips for the counter.
- **Reports**: order and revenue trends, top medicines and top distributors.

## Tech stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL, Auth, Realtime), Recharts, n8n,
WhatsApp Cloud API

## Getting started

Requires Node.js 20 (see `.nvmrc`).

```bash
git clone https://github.com/atharva-ni/medsys-distributor-dashboard.git
cd medsys-distributor-dashboard
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_USE_MOCK_DATA=true
DASHBOARD_ADMIN_EMAIL=you@example.com
DASHBOARD_ADMIN_PASSWORD=choose_a_password
```

`NEXT_PUBLIC_USE_MOCK_DATA=true` shows sample data without a database. For live data, run the SQL in `supabase/migrations/`
(and optionally `supabase/seed.sql`) on your Supabase project and set it to `false`.

```bash
npm run dev        # http://localhost:3000
```

### WhatsApp bot

Import `Medicine_Distributor_-_WhatsApp_Ordering_Bot_v3.json` into n8n, add your Supabase and WhatsApp Cloud API credentials,
and set the workflow's webhook URL in your Meta app.

## Project structure

```text
app/(auth)/          sign-in
app/(dashboard)/     dashboard pages and server actions
services/            database queries
components/          layout, charts and UI
lib/mock/            sample data
supabase/            schema and seed data
scripts/             print agent for the delivery counter (prototype)
```
