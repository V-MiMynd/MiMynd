import { useEffect, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

// Shown to iPhone and iPad users who are not running the app from their home
// screen yet, since installing it is what unlocks notifications. Nobody else
// ever sees it.
export default function InstallAppPrompt() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    const isApple = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Mac') && window.navigator.maxTouchPoints > 1);
    const onHomeScreen =
      window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    setShow(isApple && !onHomeScreen);
  }, []);

  if (!show) return null;

  return (
    <div className="max-w-md md:max-w-lg mx-auto px-4 pt-3">
      <div className="flex items-start gap-2.5 rounded-2xl border border-primary/25 bg-primary/10 px-3.5 py-3">
        <MoreHorizontal className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <p className="text-xs font-semibold text-foreground leading-snug">
          To install this app: tap the three dots, then tap share then click add to home screen
        </p>
      </div>
    </div>
  );
}