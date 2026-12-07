// Supabase Edge Function: Send Web Push Notifications
// Deploy: supabase functions deploy push-notify
// Set secrets:
//   supabase secrets set VAPID_PUBLIC_KEY=BHAExLzrtm5YIVUvy_QV-Z-LrXIip8qwXkZhDC4mQlH1H5oSmy_ZuK31ekAlhvaaGXhXumljIhhDS_VOVTD8iuw
//   supabase secrets set VAPID_PRIVATE_KEY=s9Y-4t0eM-B4Q-egrEj4fW8daMjbNhLvjItWgRfsnGk
//   supabase secrets set VAPID_CONTACT=mailto:info@suncaremedicaldiagnostics.com

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_CONTACT = Deno.env.get("VAPID_CONTACT") || "mailto:info@suncaremedicaldiagnostics.com";

// Web Push requires signing with VAPID. We use the Web Crypto API (available in Deno).

function base64UrlDecode(str: string): Uint8Array {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function base64UrlEncode(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function importVapidKeys() {
  const pubRaw = base64UrlDecode(VAPID_PUBLIC_KEY);
  const privRaw = base64UrlDecode(VAPID_PRIVATE_KEY);

  const privateKey = await crypto.subtle.importKey(
    "pkcs8",
    buildPkcs8(privRaw, pubRaw),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );
  return privateKey;
}

function buildPkcs8(privRaw: Uint8Array, pubRaw: Uint8Array): Uint8Array {
  // Build PKCS8 DER from raw 32-byte private key + 65-byte uncompressed public key
  const pkcs8Header = new Uint8Array([
    0x30, 0x81, 0x87, 0x02, 0x01, 0x00, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86,
    0x48, 0xce, 0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a, 0x86, 0x48, 0xce, 0x3d,
    0x03, 0x01, 0x07, 0x04, 0x6d, 0x30, 0x6b, 0x02, 0x01, 0x01, 0x04, 0x20,
  ]);
  const midSection = new Uint8Array([0xa1, 0x44, 0x03, 0x42, 0x00]);

  const result = new Uint8Array(
    pkcs8Header.length + privRaw.length + midSection.length + pubRaw.length
  );
  result.set(pkcs8Header, 0);
  result.set(privRaw, pkcs8Header.length);
  result.set(midSection, pkcs8Header.length + privRaw.length);
  result.set(pubRaw, pkcs8Header.length + privRaw.length + midSection.length);
  return result;
}

async function createVapidAuthHeader(
  audience: string,
  privateKey: CryptoKey
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { typ: "JWT", alg: "ES256" };
  const payload = { aud: audience, exp: now + 12 * 3600, sub: VAPID_CONTACT };

  const enc = new TextEncoder();
  const headerB64 = base64UrlEncode(enc.encode(JSON.stringify(header)));
  const payloadB64 = base64UrlEncode(enc.encode(JSON.stringify(payload)));
  const unsigned = `${headerB64}.${payloadB64}`;

  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    enc.encode(unsigned)
  );

  // Convert DER signature to raw r||s (64 bytes)
  const sigBytes = new Uint8Array(signature);
  const rawSig = derToRaw(sigBytes);

  return `vapid t=${unsigned}.${base64UrlEncode(rawSig)}, k=${VAPID_PUBLIC_KEY}`;
}

function derToRaw(der: Uint8Array): Uint8Array {
  // Parse DER SEQUENCE of two INTEGERs into raw r||s (32 bytes each)
  const raw = new Uint8Array(64);
  let offset = 2; // skip SEQUENCE tag + length
  // r
  const rLen = der[offset + 1];
  offset += 2;
  const rStart = rLen > 32 ? offset + (rLen - 32) : offset;
  const rDest = rLen < 32 ? 32 - rLen : 0;
  raw.set(der.slice(rStart, offset + rLen), rDest);
  offset += rLen;
  // s
  const sLen = der[offset + 1];
  offset += 2;
  const sStart = sLen > 32 ? offset + (sLen - 32) : offset;
  const sDest = sLen < 32 ? 64 - sLen : 32;
  raw.set(der.slice(sStart, offset + sLen), sDest);
  return raw;
}

async function encryptPayload(
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: string
): Promise<{ body: Uint8Array; headers: Record<string, string> }> {
  const enc = new TextEncoder();

  // Generate local ECDH key pair
  const localKeys = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"]
  );

  // Import subscriber's public key
  const subPubRaw = base64UrlDecode(subscription.keys.p256dh);
  const subPub = await crypto.subtle.importKey(
    "raw",
    subPubRaw,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  // ECDH shared secret
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "ECDH", public: subPub },
      localKeys.privateKey,
      256
    )
  );

  const authSecret = base64UrlDecode(subscription.keys.auth);
  const localPubRaw = new Uint8Array(
    await crypto.subtle.exportKey("raw", localKeys.publicKey)
  );

  // HKDF for the encryption key and nonce
  const ikm = await hkdf(authSecret, sharedSecret, buildInfo("auth", new Uint8Array(0), new Uint8Array(0)), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hkdf(salt, ikm, buildInfo("aesgcm", localPubRaw, subPubRaw), 32 + 12);

  const contentKey = prk.slice(0, 32);
  const nonce = prk.slice(32, 44);

  // Pad and encrypt payload
  const padded = new Uint8Array(2 + payload.length);
  padded[0] = 0;
  padded[1] = 0;
  padded.set(enc.encode(payload), 2);

  const aesKey = await crypto.subtle.importKey("raw", contentKey, "AES-GCM", false, ["encrypt"]);
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, padded)
  );

  return {
    body: encrypted,
    headers: {
      "Content-Encoding": "aesgcm",
      Encryption: `salt=${base64UrlEncode(salt)}`,
      "Crypto-Key": `dh=${base64UrlEncode(localPubRaw)}`,
    },
  };
}

function buildInfo(
  type: string,
  clientPub: Uint8Array,
  serverPub: Uint8Array
): Uint8Array {
  const enc = new TextEncoder();
  const typeBytes = enc.encode(`Content-Encoding: ${type}\0`);

  if (type === "auth") {
    return enc.encode("Content-Encoding: auth\0");
  }

  const label = enc.encode(`Content-Encoding: ${type}\0P-256\0`);
  const info = new Uint8Array(
    label.length + 2 + serverPub.length + 2 + clientPub.length
  );
  let offset = 0;
  info.set(label, offset);
  offset += label.length;
  info[offset++] = 0;
  info[offset++] = serverPub.length;
  info.set(serverPub, offset);
  offset += serverPub.length;
  info[offset++] = 0;
  info[offset++] = clientPub.length;
  info.set(clientPub, offset);
  return info;
}

async function hkdf(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  length: number
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", salt.length ? salt : new Uint8Array(32), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const prk = new Uint8Array(await crypto.subtle.sign("HMAC", key, ikm));
  const prkKey = await crypto.subtle.importKey("raw", prk, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);

  const infoWithCounter = new Uint8Array(info.length + 1);
  infoWithCounter.set(info, 0);
  infoWithCounter[info.length] = 1;

  const output = new Uint8Array(await crypto.subtle.sign("HMAC", prkKey, infoWithCounter));
  return output.slice(0, length);
}

async function sendPushToEndpoint(
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: string,
  vapidKey: CryptoKey
): Promise<boolean> {
  try {
    const url = new URL(subscription.endpoint);
    const audience = `${url.protocol}//${url.host}`;

    const auth = await createVapidAuthHeader(audience, vapidKey);
    const encrypted = await encryptPayload(subscription, payload);

    const resp = await fetch(subscription.endpoint, {
      method: "POST",
      headers: {
        Authorization: auth,
        TTL: "86400",
        "Content-Type": "application/octet-stream",
        ...encrypted.headers,
      },
      body: encrypted.body,
    });

    if (resp.status === 410 || resp.status === 404) {
      // Subscription expired/invalid — clean up
      return false;
    }

    return resp.ok;
  } catch (e) {
    console.error("Push send error:", e);
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const { recipientIds, visitorTokens, title, body, url, tag } = await req.json();

    if ((!recipientIds?.length && !visitorTokens?.length) || !title) {
      return new Response(JSON.stringify({ error: "recipientIds or visitorTokens, and title required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get push subscriptions for user-based recipients
    let subs: any[] = [];
    if (recipientIds?.length) {
      const { data } = await supabase
        .from("push_subscriptions")
        .select("id, endpoint, keys_json, user_id")
        .in("user_id", recipientIds);
      if (data) subs = subs.concat(data);
    }

    // Get push subscriptions for anonymous visitor tokens
    if (visitorTokens?.length) {
      const { data } = await supabase
        .from("push_subscriptions")
        .select("id, endpoint, keys_json, visitor_token")
        .in("visitor_token", visitorTokens);
      if (data) subs = subs.concat(data);
    }

    if (!subs?.length) {
      return new Response(JSON.stringify({ sent: 0, reason: "no subscriptions" }), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    const vapidKey = await importVapidKeys();
    const payload = JSON.stringify({ title, body: body || "", url: url || "/app/dashboard.html", tag: tag || "smd-notification" });

    let sent = 0;
    const expired: string[] = [];

    for (const sub of subs) {
      const subscription = {
        endpoint: sub.endpoint,
        keys: sub.keys_json as { p256dh: string; auth: string },
      };
      const ok = await sendPushToEndpoint(subscription, payload, vapidKey);
      if (ok) {
        sent++;
      } else {
        expired.push(sub.id);
      }
    }

    // Clean up expired subscriptions
    if (expired.length) {
      await supabase.from("push_subscriptions").delete().in("id", expired);
    }

    return new Response(JSON.stringify({ sent, expired: expired.length }), {
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (e) {
    console.error("push-notify error:", e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
});
