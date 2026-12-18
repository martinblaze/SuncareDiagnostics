/* Authentication utilities for Suncare Medical Diagnostics */

import { supabase, getUser, getProfile } from './supabase.js';
import { showToast } from './utils.js';

// Version of the Privacy Policy / Terms the patient agreed to (matches LEGAL_UPDATED in tools/legal.mjs).
export const CONSENT_VERSION = '2026-12-18';

export async function signUpPatient({ email, password, fullName, phone, consent = false }) {
  if (!consent) throw new Error('Please agree to the Terms of Use and Privacy Policy to continue.');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // The consent record travels with the account (auth.users.raw_user_meta_data).
      data: { full_name: fullName, phone, role: 'patient', consent_at: new Date().toISOString(), consent_version: CONSENT_VERSION },
    },
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signInWithPatientNumber({ patientNumber, password }) {
  const { data: patient } = await supabase
    .from('patients')
    .select('email, user_id')
    .eq('patient_number', patientNumber.toUpperCase().trim())
    .single();

  if (!patient || !patient.email) {
    throw new Error('Patient number not found. Please check and try again.');
  }

  return signIn({ email: patient.email, password });
}

export async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + appBase() + 'reset-password.html',
  });
  if (error) throw error;
}

export async function updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
  const p = window.location.pathname;
  const root = p.indexOf('/app/') > -1 ? p.substring(0, p.indexOf('/app/')) + '/' : p.indexOf('/admin/') > -1 ? p.substring(0, p.indexOf('/admin/')) + '/' : '/';
  window.location.href = root;
}

function appBase() {
  const p = window.location.pathname;
  const i = p.indexOf('/app/');
  return i > -1 ? p.substring(0, i) + '/app/' : '/app/';
}
function adminBase() {
  const p = window.location.pathname;
  const i = p.indexOf('/admin/');
  return i > -1 ? p.substring(0, i) + '/admin/' : '/admin/';
}

export async function requirePatient() {
  const user = await getUser();
  if (!user) {
    window.location.href = appBase() + 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
    return null;
  }
  const profile = await getProfile();
  if (!profile || profile.role !== 'patient') {
    window.location.href = appBase() + 'login.html?error=unauthorized';
    return null;
  }
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('user_id', user.id)
    .single();
  return { user, profile, patient };
}

export async function requireStaff(allowedRoles) {
  const user = await getUser();
  if (!user) {
    window.location.href = adminBase() + 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
    return null;
  }
  const profile = await getProfile();
  if (!profile || profile.is_active === false || !['admin', 'receptionist', 'lab_personnel', 'accountant'].includes(profile.role)) {
    window.location.href = adminBase() + 'login.html?error=unauthorized';
    return null;
  }
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    showToast('You do not have permission to access this page.', 'error');
    return null;
  }
  const { data: staff } = await supabase
    .from('staff')
    .select('*')
    .eq('user_id', user.id)
    .single();
  return { user, profile, staff };
}
