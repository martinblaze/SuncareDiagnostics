// Supabase Edge Function: create a staff account from the admin Staff page.
// Deploy: supabase functions deploy create-staff --no-verify-jwt
//   (the caller's token is verified below, so the gateway check is not needed)
// Needs migration 008_staff_security.sql: the role is passed in app_metadata,
// which only this function (service role) can set.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const ROLES = ["admin", "receptionist", "lab_personnel", "accountant"];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed." });

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1. Who is calling? Must be a signed-in, active admin.
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return reply(401, { error: "Please sign in again." });
  const { data: who, error: whoErr } = await admin.auth.getUser(token);
  if (whoErr || !who?.user) return reply(401, { error: "Please sign in again." });
  const { data: caller } = await admin.from("profiles").select("role, is_active").eq("id", who.user.id).single();
  if (!caller || caller.role !== "admin" || !caller.is_active) return reply(403, { error: "Only an admin can add staff." });

  // 2. Validate the form.
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply(400, { error: "Invalid request." }); }
  const fullName = String(body.full_name || "").trim().replace(/\s+/g, " ");
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim() || null;
  const role = String(body.role || "");
  const password = String(body.password || "");

  if (fullName.length < 2 || fullName.length > 120) return reply(400, { error: "Enter the person's full name." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return reply(400, { error: "Enter a valid email address." });
  if (!ROLES.includes(role)) return reply(400, { error: "Choose a role." });
  if (password.length < 8 || password.length > 72) return reply(400, { error: "The password must be 8 to 72 characters." });
  if (phone && !/^[+\d][\d\s-]{6,19}$/.test(phone)) return reply(400, { error: "Enter a valid phone number, or leave it empty." });

  // 3. Create the login. email_confirm: the admin vouches for the address,
  //    so the account works straight away (no email needed yet).
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, phone },
    app_metadata: { role },
  });
  if (createErr || !created?.user) {
    const msg = createErr?.message || "";
    if (/already|registered|exists/i.test(msg)) return reply(409, { error: "An account with this email already exists. Use Change role on that person instead." });
    if (/password/i.test(msg)) return reply(400, { error: msg });
    return reply(500, { error: "Could not create the account. " + msg });
  }
  const uid = created.user.id;

  // 4. Profile (made by the signup trigger) and staff record.
  const { error: profErr } = await admin.from("profiles")
    .upsert({ id: uid, role, full_name: fullName, email, phone, is_active: true });
  const { error: staffErr } = profErr ? { error: profErr } : await admin.from("staff")
    .upsert({ user_id: uid, full_name: fullName, email, phone, role, is_active: true }, { onConflict: "user_id" });

  if (profErr || staffErr) {
    await admin.auth.admin.deleteUser(uid); // don't leave a half-made account behind
    return reply(500, { error: "Could not save the staff record. " + (profErr || staffErr)!.message });
  }

  await admin.from("audit_log").insert({
    actor_id: who.user.id, action: "staff.create", entity_type: "staff", entity_id: uid,
    metadata: { email, role },
  }).then(() => {}, () => {});

  return reply(200, { ok: true, user_id: uid });
});
