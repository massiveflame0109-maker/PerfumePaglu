# PerfumePaglu

PerfumePaglu is a Next.js 15 App Router storefront using React 19, TypeScript, and Tailwind CSS 4. The existing storefront and admin UI are retained. Supabase provides authentication and the initial PostgreSQL schema; catalogue, cart, checkout, admin data operations, and image storage are being connected incrementally.

## Requirements

- Node.js 20 or 22 LTS
- npm
- A Supabase project
- Supabase CLI for applying migrations (Docker is required for local Supabase development)

## Supabase Project Setup

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL. In **Project Settings → API Keys**, copy the publishable key (`sb_publishable_...`). The legacy anon key is also supported by the client helper.
3. In **Authentication → Sign In / Providers**, enable Email authentication.
4. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000` for local work and add `http://localhost:3000/auth/callback` as a redirect URL. Add the deployed callback URL when deploying.
5. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`. Do not commit `.env.local`. Never use a Supabase secret/service-role key in `NEXT_PUBLIC_*` variables or browser code.

The app currently returns an explicit configuration message from auth forms when these values are missing. Add the real values locally before testing signup, login, reset email, or session refresh.

## Database Migrations

The schema and row-level security policies are versioned in `supabase/migrations/`. This includes the initial schema, catalogue seed, public catalogue permission, and product image Storage setup.

For a linked hosted project:

```sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push --remote
```

The project reference is in the Supabase project URL: `https://YOUR_PROJECT_REF.supabase.co`. Review migrations before applying them to a database containing existing data. The schema creates profiles and a customer role for each new Auth user. The catalogue migration seeds the demo fragrances and variants; it does not import demo orders or assign an administrator.

## Administrator Setup

The admin portal is restricted to `massiveflame0109@gmail.com` and requires that account to have an `admin` row in `public.user_roles`. New signups receive only the customer role. The route guard and database role function both check the authenticated email; other accounts cannot use the admin portal even if an old admin role row remains.

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = 'massiveflame0109@gmail.com'
on conflict (user_id, role) do nothing;
```

Never expose a service-role key or grant admin roles from client-side code. `/admin` checks the user's server-verified session, allowlisted email, and `user_roles` row; RLS applies the same checks to protected database operations.

## Authentication Status

Email/password registration, sign-in, sign-out, confirmation callback, reset-email request, password update, cookie-backed session refresh, and account/admin route guards are wired to Supabase Auth. The local project environment and database schema are configured; live authentication still depends on the Supabase project's Email provider and redirect settings and requires a real test account.

## Product Image Storage

The `product-images` bucket is configured for public image reads, JPEG/PNG/WebP files up to 5 MB, and administrator-only uploads, updates, and deletes. The existing admin editor uploads images to this bucket and saves the public URL on the product row. A real administrator session is required for upload and save operations.

Product family is stored separately from concentration in `products.fragrance_family`, matching the storefront's family filters. The current sample image files remain local project assets until rights-cleared product photography is supplied.

## Local Development

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. TypeScript and lint checks:

```sh
npx tsc --noEmit --incremental false
npm run lint
npm run build
```

## Deployment

- Configure the Supabase URL, publishable key, and canonical site URL in the deployment platform's environment settings.
- Add the production `/auth/callback` URL to Supabase Auth's allowed redirect URLs and set the production Site URL.
- Apply committed SQL migrations to the intended Supabase project before deploying code that depends on the schema.
- Keep secret/service-role keys only in trusted server environments if a future server-only operation requires one; prefer user-scoped RLS and RPCs for normal application operations.
- This implementation does not process payments. Payment status remains pending until a future verified payment integration is implemented.

## Current Integration Boundaries

The product catalogue is read from Supabase with a local demo fallback. Admin product and variant saves and product image uploads use Supabase. Cart, wishlist, order, review, profile, and admin order/delete operations are not yet fully migrated from the demo StoreProvider. Checkout RPCs/stock reservation, guest-cart merging, and authenticated end-to-end tests remain follow-up work. Existing local product images and visual styling are unchanged.
