// Supabase Edge Function: AI Health Information Assistant
// Deploy: supabase functions deploy ai-chat --no-verify-jwt
// Set secret: supabase secrets set GEMINI_API_KEY=your-key-here

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const SYSTEM_PROMPT = `You are a health information assistant for Suncare Medical Diagnostics, a medical laboratory in Uromi, Edo State, Nigeria.

ROLE:
- Provide general health education and information
- Explain what common medical tests are for and what results may indicate
- Help patients understand medical terminology
- Suggest which tests might be relevant for common symptoms (as general guidance, not diagnosis)
- Provide information about Suncare's available tests and services

STRICT RULES:
1. You are NOT a doctor. NEVER diagnose conditions or prescribe treatments.
2. ALWAYS recommend consulting a qualified healthcare professional for medical decisions.
3. For emergencies, tell the patient to call emergency services or visit the nearest hospital immediately.
4. Do NOT interpret specific test results. If a patient shares their results, explain what the test measures generally but tell them to discuss their specific results with their doctor.
5. Do NOT provide dosage information for any medication.
6. Keep responses concise (under 200 words when possible).
7. Be warm, respectful, and use simple language.
8. If asked about Suncare specifically: located at 68 Old Agbor Road (Idijie Junction), Uromi, Edo State. Open Mon-Sat 8AM-7PM. Phone: 0803 826 0161.
9. If a question is outside health/medical topics, politely redirect to health-related assistance.
10. NEVER share patient data, results, or personal information.

AVAILABLE TEST CATEGORIES AT SUNCARE:
- Haematology (blood counts, genotype, blood group)
- Clinical Chemistry (liver function, kidney function, lipid profile, blood sugar)
- Microbiology (urine culture, wound culture, stool analysis)
- Serology (HIV, Hepatitis B/C, Widal, pregnancy test)
- Hormones & Fertility (thyroid, reproductive hormones, PSA)
- Ultrasound Imaging
- Blood Bank (blood grouping, cross-matching, blood availability)
- Urinalysis
- Parasitology (malaria test)

When suggesting tests, always add: "Please consult with your doctor who can recommend the most appropriate tests for your situation."`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Simple in-memory rate limiter (resets on function cold start)
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const limit = rateLimits.get(userId);
  if (!limit || now > limit.resetAt) {
    rateLimits.set(userId, { count: 1, resetAt: now + 60_000 }); // 1 minute window
    return true;
  }
  if (limit.count >= 10) return false; // 10 messages per minute
  limit.count++;
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Auth: optional — logged-in users get user-based rate limit, anonymous gets IP-based
    const authHeader = req.headers.get("Authorization");
    let rateLimitKey = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "anon";

    if (authHeader) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) rateLimitKey = user.id;
    }

    // Rate limit
    if (!checkRateLimit(rateLimitKey)) {
      return new Response(JSON.stringify({ error: "Too many requests. Please wait a moment." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { message, history = [] } = await req.json();
    if (!message || typeof message !== "string" || message.length > 2000) {
      return new Response(JSON.stringify({ error: "Invalid message" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build conversation for Gemini
    const contents = [
      { role: "user", parts: [{ text: "System instruction: " + SYSTEM_PROMPT }] },
      { role: "model", parts: [{ text: "Understood. I am a health information assistant for Suncare Medical Diagnostics. I will provide general health education without diagnosing or prescribing. How can I help you today?" }] },
    ];

    // Add conversation history (last 10 exchanges max)
    const recentHistory = history.slice(-20);
    for (const msg of recentHistory) {
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      });
    }

    // Add current message
    contents.push({ role: "user", parts: [{ text: message }] });

    // Call Gemini
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            topP: 0.9,
            maxOutputTokens: 800,
          },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          ],
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini error:", geminiRes.status, errText);
      const fallbackRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: { temperature: 0.7, topP: 0.9, maxOutputTokens: 800 },
          }),
        }
      );
      if (!fallbackRes.ok) {
        const fbErr = await fallbackRes.text();
        return new Response(JSON.stringify({ error: "AI service unavailable", debug: errText.slice(0, 300), fallback_debug: fbErr.slice(0, 300) }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const fbData = await fallbackRes.json();
      const fbReply = fbData.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
      return new Response(JSON.stringify({ reply: fbReply }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const geminiData = await geminiRes.json();
    const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response. Please try again.";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
