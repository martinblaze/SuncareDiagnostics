# Suncare Medical Diagnostics — Deployment Guide

## Architecture

- **Public website**: Static HTML/CSS/JS hosted on GitHub Pages
- **Patient portal** (`/app/`): Static HTML with Supabase JS client (CDN ESM import)
- **Admin dashboard** (`/admin/`): Static HTML with Supabase JS client
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime, RLS)

No build step needed. All files are served as-is.

---

## Prerequisites

1. A Supabase project (free tier works for development)
2. GitHub repository with GitHub Pages enabled
3. A custom domain (optional but recommended)

---

## Step 1: Supabase Project Setup

### Create Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **anon key** from Settings > API

### Run Migrations
Run these SQL files in order via the Supabase SQL Editor (or `supabase db push`):

```
supabase/migrations/001_schema.sql   -- Tables, enums, triggers
supabase/migrations/002_rls.sql      -- Row Level Security policies
supabase/migrations/003_seed.sql     -- Initial test data, settings, appointment config
```

### Create Storage Buckets
In Supabase Dashboard > Storage, create two buckets:

1. **`receipts`** — for payment receipt uploads
   - Public: No
   - File size limit: 10 MB
   - Allowed MIME types: `image/jpeg, image/png, image/gif, image/webp, application/pdf`

2. **`results`** — for lab result files
   - Public: No
   - File size limit: 10 MB
   - Allowed MIME types: `image/jpeg, image/png, application/pdf`

### Storage Policies
Run this SQL to allow authenticated uploads and staff access:

```sql
-- Receipts: patients upload, staff read
CREATE POLICY "Patients upload receipts"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'receipts');

CREATE POLICY "Staff read receipts"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'receipts');

-- Results: staff upload, authenticated read (signed URLs enforce patient access)
CREATE POLICY "Staff upload results"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'results');

CREATE POLICY "Authenticated read results"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'results');
```

---

## Step 2: Configure the Application

Edit `assets/js/lib/config.js`:

```javascript
export const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJ...your-anon-key...';
```

**Security**: The anon key is safe for browser use — it only grants access permitted by RLS policies. Never expose the service-role key in browser code.

---

## Step 3: Create the First Admin User

### Option A: Via Supabase Dashboard
1. Go to Authentication > Users > Add User
2. Enter email and password
3. Run this SQL to set their role and create a staff record:

```sql
-- Replace 'USER_ID_HERE' with the UUID from the auth.users table
UPDATE public.profiles
SET role = 'admin', full_name = 'Admin Name'
WHERE id = 'USER_ID_HERE';

INSERT INTO public.staff (user_id, department, is_active)
VALUES ('USER_ID_HERE', 'Administration', true);
```

### Option B: Via Supabase Edge Function (recommended for production)
Create an Edge Function that:
1. Creates the user via `supabase.auth.admin.createUser()`
2. Sets their profile role
3. Creates a staff record

This keeps the service-role key server-side.

---

## Step 4: Deploy to GitHub Pages

The existing `.github/workflows/static.yml` handles deployment.

1. Push all files to the `main` branch
2. GitHub Actions will deploy to GitHub Pages automatically
3. Configure your custom domain in repo Settings > Pages

### File Structure Served
```
/                     → Public website (index.html)
/tests.html           → Test catalogue
/services.html        → Services
/app/                 → Patient portal
/app/login.html       → Patient login
/app/register.html    → Patient registration
/app/book.html        → Booking wizard
/app/dashboard.html   → Patient dashboard
/admin/               → Staff dashboard
/admin/login.html     → Staff login
```

---

## Step 5: Configure Email (Optional)

Supabase sends auth emails (confirmation, password reset) via their built-in email service on the free tier.

For production, configure a custom SMTP provider in Supabase Dashboard > Authentication > Email:
- Recommended: Resend, SendGrid, or Mailgun
- Configure the sender email and reply-to address

---

## Step 6: Review Seed Data

The seed migration (`003_seed.sql`) includes:
- **Test categories** and ~50 tests with reference prices
- **Health packages** with bundle pricing
- **Service areas** for home collection
- **Appointment config** (Mon–Sat, 30-min slots)
- **Default settings** (payment instructions, etc.)

**Before going live:**
1. Review and update all test prices in Admin > Tests & Prices
2. Update payment instructions in Admin > Settings
3. Verify appointment schedule in Admin > Settings
4. Update service areas and fees

---

## Environment Variables Reference

For server-side code (Edge Functions) only:

| Variable | Description | Where |
|---|---|---|
| `SUPABASE_URL` | Project URL | Browser config.js + server |
| `SUPABASE_ANON_KEY` | Public anon key | Browser config.js |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (**server only**) | Edge Function secrets |

---

## Security Checklist

- [ ] RLS enabled on all tables (verified by 002_rls.sql)
- [ ] Service-role key never in browser code
- [ ] Storage buckets are private (signed URLs for access)
- [ ] Admin pages check staff role before rendering
- [ ] Patient number cannot be changed by patient
- [ ] Receipt upload does not auto-verify payment
- [ ] Results require approval before publishing
- [ ] Result files served via time-limited signed URLs (5 min)

---

## Maintenance

### Adding New Test Categories
1. Admin > Tests & Prices > Add Test
2. Or insert directly in Supabase: `test_categories` table

### Managing Staff
Use **Admin > Staff > Add staff** (needs migration 008 and the `create-staff` function, see
"Adding staff from the admin page" below). Change role and Deactivate/Reactivate are on the same page.
Deactivating takes access away at once; to delete someone for good, delete the user in
Supabase > Authentication > Users.

### Blocked Dates
Insert into `blocked_dates` table to prevent bookings on specific dates (holidays, etc.):
```sql
INSERT INTO blocked_dates (date, reason)
VALUES ('2026-12-25', 'Christmas Day');
```

---

## Go-live checklist (December 2026 update)

### 1. Run the new migrations (Supabase > SQL Editor), in order
- `supabase/migrations/006_catalogue_sync.sql`: makes the booking catalogue match the website
  (7 departments, 53 bookable tests, the website's 9 packages), keeps existing prices, gives new items
  no price ("price on request"), hides the 5 tests the website doesn't offer, and sets online
  booking hours to Mon to Sat, 8:00 AM to 7:00 PM. Safe to run again.
- `supabase/migrations/007_analytics.sql`: anonymous page-view counting plus the `analytics_summary`
  function behind **Admin > Analytics**.
- `supabase/migrations/008_staff_security.sql` (**urgent, run this first if nothing else**): closes a
  hole where anyone could sign up as an admin by sending `role: "admin"` with the public key. Roles now
  come only from server-set app metadata. It also makes Deactivate actually remove access. After running
  it, check every staff-level account and delete any you don't recognise:
  `select id, full_name, email, role, created_at from profiles where role <> 'patient' order by created_at;`

### 1b. Adding staff from the admin page
Creating a login needs the secret service-role key, which must never be in the website, so a small
Edge Function does it on Supabase's server after checking the caller is an active admin.
1. Run `008_staff_security.sql` (above).
2. Deploy the function (Supabase CLI, logged in and linked to the project):
   `supabase functions deploy create-staff --no-verify-jwt`
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to functions automatically; the
   function verifies the caller's login itself.)
3. **Admin > Staff > Add staff**: name, email, optional phone, role and a temporary password. The
   account works immediately (no confirmation email is needed). Give the details to the person
   privately and ask them to change the password via "Forgot password" once email is set up.

The website (`tools/data.mjs`) is the master list. After changing tests or packages there, run
`node tools/build.mjs` and `node tools/sync-catalogue.mjs`, then run the regenerated 006 file again.

### 2. Confirm prices, then show them
1. **Admin > Tests & Prices**: check every test and package price (the seeded test prices were
   reference values). Leave a price blank for "price on request".
2. **Admin > Settings > Website**: tick **Show prices on the website**. Prices appear on the Test menu
   and Packages pages immediately; items without a price stay hidden there.

### 3. Legal
`privacy.html` and `terms.html` (text in `tools/legal.mjs`) describe what the system actually does.
Have the lab review them. Registration and guest booking now require consent, which is stored on the
account (`consent_at`, `consent_version` in the user's metadata).

### 4. Search Console
Google Search Console > Add property > URL prefix `https://martinblaze.github.io/SuncareDiagnostics/`
> HTML tag. Put the `content` value in `SITE.gscVerification` (`tools/data.mjs`), rebuild, push,
verify, then submit `sitemap.xml`. (A robots.txt under a sub-folder is ignored by crawlers, so submit
the sitemap in Search Console directly until the custom domain is live.)

### 5. When the domain is bought
- `SITE.url` and `SITE.email` in `tools/data.mjs`, `APP.email` in `assets/js/lib/config.js`
- Add a `CNAME` file containing the domain (the deploy workflow publishes it), then rebuild and push.
- Add the domain to Supabase > Authentication > URL configuration.

### What gets published
`.github/workflows/static.yml` publishes only the pages, `app/`, `admin/`, `assets/`, the sitemap,
robots, manifest and service worker. Notes, docs, `tools/` and `supabase/` are never deployed.
