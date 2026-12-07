/* Notification panel + push subscription for the patient portal */

import { supabase } from './supabase.js';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from './api.js';
import { escapeHtml } from './utils.js';
import { VAPID_PUBLIC_KEY } from './config.js';

let panelEl = null;
let listEl = null;
let dotEl = null;
let countEl = null;
let userId = null;
let notifications = [];
let isOpen = false;
let pollTimer = null;

const ICON_MAP = {
  payment_approved:       '<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/>',
  payment_rejected:       '<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>',
  booking_received:       '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  appointment_confirmed:  '<path d="M9 12l2 2 4-4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  appointment_rescheduled:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M12 10v4l2 2"/>',
  result_published:       '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
  home_collection_approved:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
  home_collection_rejected:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
  sample_collected:       '<path d="M14.5 2v6a2 2 0 0 0 2 2h2.5"/><path d="M9.5 2v6a2 2 0 0 1-2 2H5"/>',
  general:                '<path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  if (days < 7) return days + 'd ago';
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' });
}

function renderList() {
  if (!listEl) return;
  if (!notifications.length) {
    listEl.innerHTML = `
      <div style="text-align:center; padding:48px 20px; color:var(--mute);">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:12px; opacity:.4;"><path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <p style="font-size:14px; font-weight:500;">No notifications yet</p>
        <p style="font-size:13px; margin-top:4px;">We'll notify you about bookings, results and more.</p>
      </div>`;
    return;
  }
  listEl.innerHTML = notifications.map(n => {
    const icon = ICON_MAP[n.type] || ICON_MAP.general;
    return `
      <div class="notif-item${n.is_read ? '' : ' is-unread'}" data-id="${n.id}">
        <div class="notif-item__ico">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${icon}</svg>
        </div>
        <div class="notif-item__body">
          <div class="notif-item__title">${escapeHtml(n.title)}</div>
          <div class="notif-item__msg">${escapeHtml(n.message)}</div>
          <div class="notif-item__time">${timeAgo(n.created_at)}</div>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('.notif-item.is-unread').forEach(el => {
    el.addEventListener('click', async () => {
      const id = el.dataset.id;
      el.classList.remove('is-unread');
      await markNotificationRead(id);
      const n = notifications.find(x => x.id === id);
      if (n) n.is_read = true;
      updateDot();
    });
  });
}

function updateDot() {
  const unread = notifications.filter(n => !n.is_read).length;
  if (dotEl) dotEl.style.display = unread > 0 ? 'block' : 'none';
  if (countEl) countEl.textContent = unread > 99 ? '99+' : unread;
  if (countEl) countEl.style.display = unread > 0 ? 'flex' : 'none';
}

function createPanel() {
  panelEl = document.createElement('div');
  panelEl.className = 'notif-panel';
  panelEl.innerHTML = `
    <div class="notif-panel__head">
      <h3 style="font-size:16px; font-weight:600;">Notifications</h3>
      <div style="display:flex; gap:8px; align-items:center;">
        <button id="notif-read-all" class="btn-app btn-app--ghost btn-app--sm" style="font-size:12px;">Mark all read</button>
        <button id="notif-close" style="width:32px; height:32px; display:flex; align-items:center; justify-content:center; border-radius:8px; color:var(--ink-2); transition:background .2s;" title="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="notif-panel__list" id="notif-list"></div>
    <div style="padding:12px 20px; border-top:1px solid var(--line); text-align:center;">
      <a href="notifications.html" style="font-size:13px; font-weight:500; color:var(--blue-ink);">View all notifications</a>
    </div>`;
  document.body.appendChild(panelEl);

  const overlay = document.createElement('div');
  overlay.id = 'notif-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.2);z-index:199;opacity:0;pointer-events:none;transition:opacity .35s;';
  document.body.appendChild(overlay);

  listEl = panelEl.querySelector('#notif-list');

  panelEl.querySelector('#notif-close').addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);

  panelEl.querySelector('#notif-read-all').addEventListener('click', async () => {
    if (!userId) return;
    await markAllNotificationsRead(userId);
    notifications.forEach(n => n.is_read = true);
    renderList();
    updateDot();
  });
}

function openPanel() {
  if (!panelEl) createPanel();
  renderList();
  requestAnimationFrame(() => {
    panelEl.classList.add('is-open');
    document.getElementById('notif-overlay').style.opacity = '1';
    document.getElementById('notif-overlay').style.pointerEvents = 'auto';
  });
  isOpen = true;
}

function closePanel() {
  if (!panelEl) return;
  panelEl.classList.remove('is-open');
  const ov = document.getElementById('notif-overlay');
  if (ov) { ov.style.opacity = '0'; ov.style.pointerEvents = 'none'; }
  isOpen = false;
}

async function refresh() {
  if (!userId) return;
  try {
    notifications = await getNotifications(userId);
    updateDot();
    if (isOpen) renderList();
  } catch (e) {
    console.warn('[Notifications] refresh error:', e.message);
  }
}

export async function initNotifications(uid) {
  userId = uid;

  dotEl = document.getElementById('notif-dot');
  countEl = document.getElementById('notif-count');

  const btn = document.getElementById('notif-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      if (isOpen) closePanel();
      else openPanel();
    });
  }

  await refresh();

  pollTimer = setInterval(refresh, 30000);

  subscribePush().catch(e => console.warn('[Push] subscription skipped:', e.message));
}

export function destroyNotifications() {
  if (pollTimer) clearInterval(pollTimer);
  if (panelEl) panelEl.remove();
  const ov = document.getElementById('notif-overlay');
  if (ov) ov.remove();
}

// ═══════════ PUSH NOTIFICATIONS ═══════════

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

async function subscribePush() {
  if (!VAPID_PUBLIC_KEY || !('serviceWorker' in navigator) || !('PushManager' in window)) return;

  const reg = await navigator.serviceWorker.register('../sw.js');
  await navigator.serviceWorker.ready;

  let sub = await reg.pushManager.getSubscription();
  if (sub) {
    await savePushSubscription(sub);
    return;
  }

  if (Notification.permission === 'granted') {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    await savePushSubscription(sub);
    return;
  }

  if (Notification.permission === 'denied') return;

  const lastDismissed = localStorage.getItem('push_prompt_dismissed_at');
  const cooldown = 5 * 60 * 1000;
  if (lastDismissed && Date.now() - Number(lastDismissed) < cooldown) return;

  setTimeout(() => showPushPrompt(reg), 3000);
}

async function savePushSubscription(sub) {
  const subJson = sub.toJSON();
  const { error } = await supabase.from('push_subscriptions').upsert({
    user_id: userId,
    endpoint: subJson.endpoint,
    keys_json: subJson.keys,
  }, { onConflict: 'user_id,endpoint' });
  if (error) console.warn('[Push] save error:', error.message);
}

function showPushPrompt(reg) {
  const prompt = document.createElement('div');
  prompt.className = 'push-prompt';
  prompt.innerHTML = `
    <div class="push-prompt__icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    </div>
    <div class="push-prompt__body">
      <div class="push-prompt__title">Enable Push Notifications</div>
      <div class="push-prompt__msg">Get instant updates on your bookings, test results and payments — even when you're not on the site.</div>
    </div>
    <div class="push-prompt__actions">
      <button class="btn-app btn-app--primary btn-app--sm" id="push-prompt-enable">Enable</button>
      <button class="btn-app btn-app--ghost btn-app--sm" id="push-prompt-later">Later</button>
    </div>
    <button class="push-prompt__close" id="push-prompt-close" title="Dismiss">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>`;
  document.body.appendChild(prompt);

  requestAnimationFrame(() => requestAnimationFrame(() => prompt.classList.add('is-visible')));

  function dismiss() {
    prompt.classList.remove('is-visible');
    localStorage.setItem('push_prompt_dismissed_at', String(Date.now()));
    setTimeout(() => prompt.remove(), 350);
  }

  prompt.querySelector('#push-prompt-enable').addEventListener('click', async () => {
    prompt.classList.remove('is-visible');
    setTimeout(() => prompt.remove(), 350);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
      await savePushSubscription(sub);
    } catch (e) {
      console.warn('[Push] enable error:', e.message);
    }
  });

  prompt.querySelector('#push-prompt-later').addEventListener('click', dismiss);
  prompt.querySelector('#push-prompt-close').addEventListener('click', dismiss);
}
