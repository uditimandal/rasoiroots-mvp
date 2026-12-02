# RasoiRoots MVP — starter build

A responsive React + TypeScript web-app prototype for a regional home-food marketplace.

## What is included
- Customer discovery by cuisine, chef and neighbourhood
- Chef cards and sample menu listings
- Custom food requests (including dishes not on the menu)
- Admin dashboard to enrol chefs and add menu items
- Order/request list and a simple chef workspace for status changes
- Supabase client wiring and an initial SQL schema
- Demo mode with sample data when Supabase credentials are absent

## Run locally
1. Install Node.js 20 or later.
2. Unzip this project and open a terminal in the project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. For demo mode, leave the Supabase values blank. For database mode, fill in the project URL and anon key from your Supabase project.
6. Run `npm run dev` and open the local URL printed by Vite.

## Connect Supabase
1. Create a Supabase project under the appropriate adult/business account owner.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`.
4. Restart the dev server.

### Important current limitation
The first visual prototype uses demo data when Supabase is not configured. The database schema is a starting point, but the admin and chef write workflows need trusted server-side authorization before production. Do not weaken RLS by enabling unrestricted public writes. Add Supabase Auth and secure admin/chef server functions before collecting real customer details or accepting live orders.

## Payments and delivery
- This MVP does **not** collect real money. Checkout is intentionally not enabled yet.
- For payment gateway integration, build a trusted backend endpoint to create payment orders, verify provider signatures/webhooks, reconcile refunds and handle vendor settlements. Never put gateway secret keys in frontend code.
- Start with sandbox credentials only after the adult/business account owner has completed provider onboarding. Cashfree Easy Split and Razorpay Route are marketplace options to evaluate; confirm eligibility, fees, KYC, supported settlement model and current terms directly with the provider.
- Delivery is manual/pickup in this prototype. Add a delivery adapter only after confirming the provider supports pickup from home-chef addresses, food parcels, serviceability and live tracking in the launch neighbourhood.
- Do not store card details, UPI PINs or other payment credentials in this app.

## Before a real pilot
- Add authentication and role-based server authorization.
- Restrict chef/admin order visibility and status changes.
- Add verified chef onboarding, food-safety checks and applicable FSSAI compliance.
- Add privacy notice, consent, retention/deletion process and customer support.
- Validate delivery coverage and packaging/food-safety requirements.
- Complete payment provider KYC and business onboarding.
