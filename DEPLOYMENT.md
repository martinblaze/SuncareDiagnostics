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
1. Create user in Supabase Auth
2. Set their profile role via SQL or Edge Function
3. Create staff record
4. Manage role/activation in Admin > Staff

### Blocked Dates
Insert into `blocked_dates` table to prevent bookings on specific dates (holidays, etc.):
```sql
INSERT INTO blocked_dates (date, reason)
VALUES ('2026-12-25', 'Christmas Day');
```
