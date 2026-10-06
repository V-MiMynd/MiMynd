import { useEffect, useState } from 'react';
import CrisisReachDialog from '@/components/CrisisReachDialog';
import { crisisLineFor } from '@/lib/crisisLines';

// Mounted once, app-wide. A phone hands a tel:/sms: link to the dialer, but a
// computer has nowhere to send it — a desktop tap on 911 or 988 would silently
// do nothing. This catches taps on the app's crisis numbers and, on a device
// with no dialer, opens a panel with the number, a copy button and the online
// chat where the line has one. Personal contacts' numbers are left alone.
export default function CrisisDialGuard() {
  const [line, setLine] = useState(null);

  useEffect(() => {
    if (window.matchMedia?.('(pointer: coarse)')?.matches) return undefined;

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target?.closest?.('a[href^="tel:"], a[href^="sms:"]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const number = href.slice(href.indexOf(':') + 1).split('?')[0].replace(/\D/g, '');
      const match = crisisLineFor(number);
      if (!match) return;
      e.preventDefault();
      e.stopPropagation();
      setLine({ ...match, kind: href.startsWith('sms:') ? 'sms' : 'call' });
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return <CrisisReachDialog line={line} onClose={() => setLine(null)} />;
}