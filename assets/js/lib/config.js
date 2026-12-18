/*  Suncare Medical Diagnostics — application configuration.
    SUPABASE_URL and SUPABASE_ANON_KEY are safe for the browser (Row Level Security protects data).
    Replace the placeholder values with your Supabase project credentials. */

export const SUPABASE_URL  = 'https://ucejblnvtezxicpkwgbg.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_RVw7W2E25bIa3bwfszXnnA_KljBLUCu';

export const APP = {
  name: 'Suncare Medical Diagnostics',
  tagline: 'Accurate Results. Informed Decisions. Better Outcomes.',
  address: '68 Old Agbor Road (Idijie Junction), Uromi, Edo State, Nigeria',
  phones: ['+2348038260161', '+2347056483707', '+2349054768059'],
  whatsapp: '+2348038260161',
  email: '', // add once the domain is bought and a mailbox exists (also SITE.email in tools/data.mjs)
  hours: { open: 8, close: 19, days: [1, 2, 3, 4, 5, 6] }, // Mon-Sat
  currency: 'NGN',
  currencySymbol: '₦',
  patientNumberPrefix: 'SMD',
  bookingRefPrefix: 'BK',
};

export const VAPID_PUBLIC_KEY = 'BHAExLzrtm5YIVUvy_QV-Z-LrXIip8qwXkZhDC4mQlH1H5oSmy_ZuK31ekAlhvaaGXhXumljIhhDS_VOVTD8iuw';

// AI Health Assistant — set your Gemini key in localStorage for local dev:
//   localStorage.setItem('GEMINI_API_KEY', 'your-key-here');
// In production, use AI_MODE = 'edge' (Supabase Edge Function).
export const GEMINI_API_KEY = (typeof localStorage !== 'undefined' && localStorage.getItem('GEMINI_API_KEY')) || '';
export const AI_MODE = 'edge'; // 'direct' = call Gemini from browser (dev only), 'edge' = call Supabase Edge Function (production)
