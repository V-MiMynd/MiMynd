import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

// Persistent, low-key reassurance that support is always one tap away.
// Rendered in the Layout so it sits above the bottom nav on every page —
// universal but never loud. Hidden on the Crisis Support page itself.
export default function HelpAlwaysHere({ hidden = false }) {
  if (hidden) return null;
  return (
    <Link
      to="/CrisisSupport"
      aria-label="Help is always here — crisis support"
      className="fixed right-4 z-40 flex items-center gap-1.5 rounded-full bg-white/85 dark:bg-black/60 backdrop-blur border border-primary/20 shadow-lg px-3.5 py-2 active:scale-95 transition-transform"
      style={{ bottom: 'calc(96px + env(safe-area-inset-bottom))' }}
    >
      <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
      <span className="text-xs font-bold text-foreground">Help is always here</span>
    </Link>
  );
}