import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { Bell, Mail, Smartphone, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const HOURS = [14, 15, 16, 17, 18, 19, 20, 21, 22];

// Curated, named timezones keyed by their UTC offset (what we actually store).
// The reminder workflows dispatch when each user's local hour equals their
// chosen reminder hour, computed from this offset — so it covers half-hour
// and quarter-hour zones too. Labels make picking a timezone self-explanatory.
const TIMEZONES = [
  { offset: -12, label: '(UTC-12) Baker Island, Howland Island' },
  { offset: -11, label: '(UTC-11) American Samoa, Niue' },
  { offset: -10, label: '(UTC-10) Hawaii' },
  { offset: -9, label: '(UTC-9) Alaska' },
  { offset: -8, label: '(UTC-8) Pacific Time — Los Angeles, Vancouver' },
  { offset: -7, label: '(UTC-7) Mountain Time — Denver, Calgary' },
  { offset: -6, label: '(UTC-6) Central Time — Chicago, Mexico City' },
  { offset: -5, label: '(UTC-5) Eastern Time — New York, Toronto' },
  { offset: -4, label: '(UTC-4) Atlantic — Halifax, Caracas' },
  { offset: -3.5, label: '(UTC-3:30) Newfoundland' },
  { offset: -3, label: '(UTC-3) Brasilia, Buenos Aires' },
  { offset: -2, label: '(UTC-2) Mid-Atlantic' },
  { offset: -1, label: '(UTC-1) Azores, Cape Verde' },
  { offset: 0, label: '(UTC+0) London, Dublin, Lisbon (GMT)' },
  { offset: 1, label: '(UTC+1) Berlin, Paris, Madrid, Rome' },
  { offset: 2, label: '(UTC+2) Athens, Cairo, Johannesburg' },
  { offset: 3, label: '(UTC+3) Moscow, Istanbul, Nairobi' },
  { offset: 3.5, label: '(UTC+3:30) Tehran' },
  { offset: 4, label: '(UTC+4) Dubai, Baku' },
  { offset: 4.5, label: '(UTC+4:30) Kabul' },
  { offset: 5, label: '(UTC+5) Karachi, Tashkent' },
  { offset: 5.5, label: '(UTC+5:30) India, Sri Lanka' },
  { offset: 5.75, label: '(UTC+5:45) Kathmandu' },
  { offset: 6, label: '(UTC+6) Dhaka, Almaty' },
  { offset: 6.5, label: '(UTC+6:30) Yangon' },
  { offset: 7, label: '(UTC+7) Bangkok, Jakarta, Hanoi' },
  { offset: 8, label: '(UTC+8) Beijing, Singapore, Perth' },
  { offset: 9, label: '(UTC+9) Tokyo, Seoul' },
  { offset: 9.5, label: '(UTC+9:30) Adelaide, Darwin' },
  { offset: 10, label: '(UTC+10) Sydney, Melbourne, Brisbane' },
  { offset: 11, label: '(UTC+11) Solomon Islands, Noumea' },
  { offset: 12, label: '(UTC+12) Auckland, Fiji' },
  { offset: 13, label: '(UTC+13) Samoa, Tonga' },
  { offset: 14, label: '(UTC+14) Kiribati' },
];

function hourLabel(h) {
  return `${h <= 12 ? h : h - 12}:00 ${h < 12 ? 'AM' : 'PM'}`;
}

async function requestPushPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  const result = await Notification.requestPermission();
  return result;
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    return reg;
  } catch {
    return null;
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const out = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) out[i] = rawData.charCodeAt(i);
  return out;
}

async function ensurePushSubscription(vapidPublicKey) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  const reg = await registerServiceWorker();
  if (!reg) return null;
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }
  return sub;
}

export default function WellnessReminders({ userProfile, onSave, userEmail }) {
  const [enabled, setEnabled] = useState(userProfile?.notification_consent ?? false);
  const [notifType, setNotifType] = useState(userProfile?.notification_type ?? 'email');
  const [hour, setHour] = useState(userProfile?.notification_hour ?? 20);
  const [tzOffset, setTzOffset] = useState(
    typeof userProfile?.user_timezone_offset === 'number'
      ? userProfile.user_timezone_offset
      : -new Date().getTimezoneOffset() / 60
  );
  const [pushStatus, setPushStatus] = useState(null); // null | 'granted' | 'denied' | 'unsupported'
  const [saving, setSaving] = useState(false);
  const [testEmailSent, setTestEmailSent] = useState(false);
  const [testEmailLoading, setTestEmailLoading] = useState(false);
  const [testPushSent, setTestPushSent] = useState(false);
  const [testPushLoading, setTestPushLoading] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Check current push permission on mount
  useEffect(() => {
    if (!('Notification' in window)) {
      setPushStatus('unsupported');
    } else {
      setPushStatus(Notification.permission);
    }
  }, []);

  const wantsPush = notifType === 'push' || notifType === 'both';
  const wantsEmail = notifType === 'email' || notifType === 'both';

  const handleSave = async () => {
    setSaving(true);

    const updates = {
      notification_consent: enabled,
      notification_type: notifType,
      notification_hour: hour,
      user_email: userEmail,
      user_timezone_offset: tzOffset,
    };

    // If push is requested, request permission and create a Web Push subscription
    // stored on the profile so the server can deliver reminders even when the
    // browser is closed.
    if (enabled && wantsPush) {
      const perm = await requestPushPermission();
      setPushStatus(perm);
      if (perm === 'granted') {
        try {
          const res = await base44.functions.invoke('getVapidPublicKey');
          const sub = await ensurePushSubscription(res.data?.publicKey);
          if (sub) updates.push_subscription = JSON.stringify(sub);
        } catch (e) {
          console.error(e);
        }
      }
    }

    await onSave(updates);

    setSaving(false);
    setDirty(false);
  };

  const handleSendTestEmail = async () => {
    if (!userEmail) return;
    setTestEmailLoading(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: userEmail,
        subject: '🐦 MiMynd — Reminder test',
        body: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;">
          <h2 style="color:#7c3aed;">Hey ${userProfile?.username || 'there'}! 👋</h2>
          <p>This is a test of your MiMynd wellness reminder.</p>
          <p>Your reminder is set for <strong>${hourLabel(hour)}</strong>. Each day, if you haven't checked in by that time, you'll receive an email like this one.</p>
          <p style="color:#64748b;font-size:13px;">Open MiMynd to log your mood, sleep, and coping tools 💜</p>
        </div>`,
        from_name: 'MiMynd',
      });
      setTestEmailSent(true);
      setTimeout(() => setTestEmailSent(false), 5000);
    } catch (e) {
      console.error(e);
    }
    setTestEmailLoading(false);
  };

  const handleSendTestPush = async () => {
    if (!('Notification' in window)) return;
    setTestPushLoading(true);
    try {
      const perm = await requestPushPermission();
      setPushStatus(perm);
      if (perm !== 'granted') {
        setTestPushLoading(false);
        return;
      }
      const res = await base44.functions.invoke('getVapidPublicKey');
      const sub = await ensurePushSubscription(res.data?.publicKey);
      if (!sub) {
        setTestPushLoading(false);
        return;
      }
      // Persist the subscription so the server can reach this device later.
      await onSave({ push_subscription: JSON.stringify(sub) });
      await base44.functions.invoke('sendTestPush', {
        subscription: sub,
        name: userProfile?.username || 'there',
      });
      setTestPushSent(true);
      setTimeout(() => setTestPushSent(false), 5000);
    } catch (e) {
      console.error(e);
    }
    setTestPushLoading(false);
  };

  const mark = (val, field) => {
    if (field === 'enabled') setEnabled(val);
    else if (field === 'type') setNotifType(val);
    else if (field === 'hour') setHour(val);
    setDirty(true);
  };

  return (
    <div className="space-y-5">
      {/* Master toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-violet-500" />
          <div>
            <Label className="text-sm font-semibold text-slate-800">Wellness Reminders</Label>
            <p className="text-xs text-slate-500 mt-0.5">Get reminded to check in daily</p>
          </div>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={(v) => mark(v, 'enabled')}
        />
      </div>

      {enabled && (
        <div className="space-y-4 pt-1">
          {/* Notification type */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">How do you want to be reminded?</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'email', icon: Mail, label: 'Email' },
                { value: 'push', icon: Smartphone, label: 'Push' },
                { value: 'both', icon: Bell, label: 'Both' },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => mark(value, 'type')}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-sm font-semibold transition-all ${
                    notifType === value
                      ? 'bg-violet-500 text-white border-violet-500 shadow-md'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Push permission status */}
          {wantsPush && (
            <div className={`flex items-start gap-2 text-xs rounded-xl px-3 py-2 ${
              pushStatus === 'granted'
                ? 'bg-green-50 text-green-700'
                : pushStatus === 'denied'
                ? 'bg-red-50 text-red-700'
                : pushStatus === 'unsupported'
                ? 'bg-slate-50 text-slate-500'
                : 'bg-amber-50 text-amber-700'
            }`}>
              {pushStatus === 'granted' && <><CheckCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /> Push notifications are enabled on this device.</>}
              {pushStatus === 'denied' && <><AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /> Push notifications are blocked. Please allow them in your browser settings, then save again.</>}
              {pushStatus === 'unsupported' && <><AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /> Push notifications aren't supported on this browser. Try email instead.</>}
              {pushStatus === 'default' && <><Bell className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /> Hit Save to enable push notifications — your browser will ask for permission.</>}
            </div>
          )}

          {wantsPush && pushStatus === 'granted' && (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2 inline-flex items-center gap-1">
              <WinEmoji emoji="⚡" size={12} className="inline-block align-middle" /> Push notifications work while your browser is open. For the most reliable reminders when your browser is closed, use Email or Both.
            </p>
          )}

          {/* Time picker */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Reminder time</p>
            <div className="grid grid-cols-3 gap-2">
              {HOURS.map(h => (
                <button
                  key={h}
                  onClick={() => mark(h, 'hour')}
                  className={`min-h-[44px] rounded-xl text-sm font-medium border transition-all ${
                    hour === h
                      ? 'bg-violet-500 text-white border-violet-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                  }`}
                >
                  {hourLabel(h)}
                </button>
              ))}
            </div>
          </div>

          {/* Timezone */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1">Your timezone</p>
            <p className="text-xs text-slate-400 mb-2">We send reminders at this offset so they land at your local time — even if you travel.</p>
            <Select
              value={String(tzOffset)}
              onValueChange={(v) => { setTzOffset(Number(v)); setDirty(true); }}
            >
              <SelectTrigger className="w-full min-h-[44px] h-auto rounded-xl text-sm font-medium border-slate-200 bg-white text-slate-700 focus:border-violet-400">
                <SelectValue placeholder="Select your timezone" />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz.offset} value={String(tz.offset)}>
                    {tz.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Actions row */}
          <div className="space-y-2 pt-1">
            <Button
              onClick={handleSave}
              disabled={saving || !dirty}
              className="w-full bg-violet-500 hover:bg-violet-600 text-white"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Reminders'}
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSendTestPush}
                disabled={testPushLoading || testPushSent || pushStatus === 'unsupported'}
                className="flex-1"
              >
                {testPushLoading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : testPushSent
                  ? <><CheckCircle className="w-3.5 h-3.5 mr-1 text-green-500" /> Sent!</>
                  : <><WinEmoji emoji="🔔" size={14} className="inline-block align-middle" /> Test Push</>}
              </Button>
              <Button
                variant="outline"
                onClick={handleSendTestEmail}
                disabled={testEmailLoading || testEmailSent}
                className="flex-1"
              >
                {testEmailLoading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : testEmailSent
                  ? <><CheckCircle className="w-3.5 h-3.5 mr-1 text-green-500" /> Sent!</>
                  : <><WinEmoji emoji="✉️" size={14} className="inline-block align-middle" /> Test Email</>}
              </Button>
            </div>
          </div>

          {!dirty && (
            <p className="text-xs text-center text-slate-400">
              {wantsEmail
                ? <span className="inline-flex items-center gap-1"><WinEmoji emoji="📬" size={12} className="inline-block align-middle" /> {`You'll get an email at ${hourLabel(hour)} on days you haven't checked in.`}</span>
                : <span className="inline-flex items-center gap-1"><WinEmoji emoji="🔔" size={12} className="inline-block align-middle" /> {`Push reminder set for ${hourLabel(hour)}.`}</span>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}