import { base44 } from '@/api/base44Client';

// Web Push plumbing, shared by the reminder settings card and the background
// sync that runs on app open.
//
// A push subscription belongs to one device and can disappear without anyone
// touching their settings: iOS purges them, removing and re-adding the
// home-screen app leaves the old one dead, the browser rotates the endpoint, or
// the app's push keys get replaced. The profile then still says "push", but the
// server has nothing to send to and the reminders go silent — so a subscription
// has to be re-created from the app itself, not only when settings are saved.

export async function requestPushPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return await Notification.requestPermission();
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const out = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) out[i] = rawData.charCodeAt(i);
  return out;
}

// Returns this device's push subscription, creating it if needed.
// forceFresh replaces an existing subscription: used when the server has none
// stored for the user, since the leftover local one may be bound to old push
// keys and would be rejected by the push service.
export async function ensurePushSubscription({ forceFresh = false } = {}) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;

  const res = await base44.functions.invoke('getVapidPublicKey');
  const publicKey = res?.data?.publicKey;
  if (!publicKey) return null;

  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  let sub = await reg.pushManager.getSubscription();
  if (sub && forceFresh) {
    try { await sub.unsubscribe(); } catch { /* ignore: we re-subscribe below */ }
    sub = null;
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }
  return sub;
}