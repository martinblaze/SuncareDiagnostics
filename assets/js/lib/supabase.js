/* Supabase client singleton for browser use.
   Imported as: import { supabase } from './supabase.js'; */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

if (!SUPABASE_URL || SUPABASE_URL.includes('your-project')) {
  console.warn('Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in assets/js/lib/config.js');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storageKey: 'smd-auth',
  },
});

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getProfile() {
  const user = await getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  return data;
}

export async function requireAuth(allowedRoles) {
  const session = await getSession();
  if (!session) {
    const p = window.location.pathname;
    const i = p.indexOf('/app/');
    const base = i > -1 ? p.substring(0, i) + '/app/' : '/app/';
    window.location.href = base + 'login.html?redirect=' + encodeURIComponent(p);
    return null;
  }
  if (allowedRoles) {
    const profile = await getProfile();
    if (!profile || !allowedRoles.includes(profile.role)) {
      const p = window.location.pathname;
      const i = p.indexOf('/app/');
      const base = i > -1 ? p.substring(0, i) + '/app/' : '/app/';
      window.location.href = base + 'login.html?error=unauthorized';
      return null;
    }
    return { session, profile };
  }
  return { session };
}
