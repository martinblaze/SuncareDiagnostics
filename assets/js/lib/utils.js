/* Shared utilities for the Suncare application */

import { APP } from './config.js';

export function formatNaira(amount) {
  return APP.currencySymbol + Number(amount).toLocaleString('en-NG');
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-NG', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-NG', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatTime(timeStr) {
  const [h, m] = timeStr.split(':');
  const hr = parseInt(h, 10);
  const ampm = hr >= 12 ? 'PM' : 'AM';
  return ((hr % 12) || 12) + ':' + m + ' ' + ampm;
}

export function generateRef(prefix, length = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = '';
  const arr = crypto.getRandomValues(new Uint8Array(length));
  for (let i = 0; i < length; i++) ref += chars[arr[i] % chars.length];
  return prefix + '-' + ref;
}

export async function generatePatientNumber(supabase) {
  const prefix = APP.patientNumberPrefix;
  const { data } = await supabase
    .from('patients')
    .select('patient_number')
    .like('patient_number', prefix + '-%')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  var next = 1;
  if (data && data.patient_number) {
    var num = parseInt(data.patient_number.split('-')[1], 10);
    if (!isNaN(num)) next = num + 1;
  }
  return prefix + '-' + String(next).padStart(4, '0');
}

export function generateBookingRef() {
  return generateRef(APP.bookingRefPrefix, 8);
}

export function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function debounce(fn, ms = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function isLabOpen() {
  const lagos = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
  const day = lagos.getDay();
  const h = lagos.getHours() + lagos.getMinutes() / 60;
  return APP.hours.days.includes(day) && h >= APP.hours.open && h < APP.hours.close;
}

export function statusBadge(status) {
  const map = {
    pending: ['Pending', 'badge--warn'],
    pending_verification: ['Pending Verification', 'badge--warn'],
    confirmed: ['Confirmed', 'badge--ok'],
    approved: ['Approved', 'badge--ok'],
    published: ['Published', 'badge--ok'],
    completed: ['Completed', 'badge--ok'],
    rejected: ['Rejected', 'badge--err'],
    cancelled: ['Cancelled', 'badge--mute'],
    processing: ['Processing', 'badge--blue'],
    collecting: ['Sample Collection', 'badge--blue'],
    en_route: ['En Route', 'badge--blue'],
    sample_collected: ['Sample Collected', 'badge--blue'],
    pending_approval: ['Pending Approval', 'badge--warn'],
    draft: ['Draft', 'badge--mute'],
  };
  const [label, cls] = map[status] || [status, 'badge--mute'];
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}

export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast--show'));
  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

export function confirmDialog(message) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.innerHTML = `
      <div class="dialog">
        <p class="dialog__msg">${escapeHtml(message)}</p>
        <div class="dialog__actions">
          <button class="btn btn--sm btn--line dialog__cancel">Cancel</button>
          <button class="btn btn--sm dialog__confirm">Confirm</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('dialog--show'));
    overlay.querySelector('.dialog__cancel').addEventListener('click', () => {
      overlay.remove(); resolve(false);
    });
    overlay.querySelector('.dialog__confirm').addEventListener('click', () => {
      overlay.remove(); resolve(true);
    });
  });
}

export function emptyState(icon, title, message) {
  return `<div class="empty-state">
    <svg class="empty-state__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${icon}</svg>
    <h3 class="empty-state__title">${escapeHtml(title)}</h3>
    <p class="empty-state__msg">${escapeHtml(message)}</p>
  </div>`;
}

export function loader() {
  return '<div class="loader"><span></span><span></span><span></span></div>';
}
