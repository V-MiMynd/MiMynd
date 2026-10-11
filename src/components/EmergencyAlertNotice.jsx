import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LifeBuoy, Mail } from 'lucide-react';

// Tells the user when MiMynd automatically emailed/texted their emergency
// contacts on their behalf: when it went out, why it was triggered, and which
// contacts were reached (and how). It reads the last alert from localStorage,
// which useCrisisSignals writes whenever an alert fires. Only shows alerts from
// the last 24 hours, and each one is dismissable on its own (keyed by timestamp),
// so a brand-new alert pops a fresh notice even after an earlier one was closed.
export default function EmergencyAlertNotice() {
  const [info, setInfo] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('lastEmergencyAlert') || 'null');
      if (!saved || !saved.when) { setInfo(null); return; }
      const ageMs = Date.now() - new Date(saved.when).getTime();
      if (ageMs > 24 * 3600 * 1000) { setInfo(null); return; }
      if (localStorage.getItem(`emergencyAlertDismissed_${saved.when}`)) { setInfo(null); return; }
      setInfo(saved);
      setDismissed(false);
    } catch {
      setInfo(null);
    }
  };

  useEffect(() => {
    load();
    window.addEventListener('emergencyAlertSent', load);
    return () => window.removeEventListener('emergencyAlertSent', load);
  }, []);

  const dismiss = () => {
    if (info?.when) localStorage.setItem(`emergencyAlertDismissed_${info.when}`, '1');
    setDismissed(true);
  };

  if (!info || dismissed) return null;

  const when = new Date(info.when);
  const whenText = when.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const contacts = Array.isArray(info.contacts) ? info.contacts : [];
  const isCrisis = info.crisis === true;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="mx-auto max-w-2xl mb-4 px-4"
      >
        <div className={`rounded-2xl border p-4 ${isCrisis ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900' : 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900'}`}>
          <div className="flex items-start gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isCrisis ? 'bg-rose-500' : 'bg-amber-500'}`}>
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-foreground">
                {isCrisis ? 'We reached out to your emergency contacts' : 'We sent a check-in to your emergency contacts'}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Sent {whenText} because {info.reasonText}.
              </p>
              {contacts.length > 0 ? (
                <p className="text-xs text-foreground/80 mt-1.5">
                  <span className="font-semibold">Sent to: </span>
                  {contacts.map((c, i) => (
                    <span key={i}>
                      {c.name} <span className="text-muted-foreground">({c.channel})</span>
                      {i < contacts.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground mt-1.5">No contacts could be reached — add an emergency contact in Profile so someone is notified next time.</p>
              )}
              <div className="flex gap-2 mt-3">
                <Link to="/CrisisSupport" className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-3 py-2 text-xs font-bold">
                  <LifeBuoy className="w-3.5 h-3.5" /> Get Help
                </Link>
                <button onClick={dismiss} className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-muted">
                  Got it
                </button>
              </div>
            </div>
            <button onClick={dismiss} aria-label="Dismiss" className="text-muted-foreground/60 hover:text-foreground flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}