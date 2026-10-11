import { motion } from 'framer-motion';
import { AlertTriangle, Phone, MessageSquare } from 'lucide-react';

// The big, unmissable safety message shown on the home page when the user's
// recent writing shows signs of loneliness, self-harm or suicide, or when they
// have logged 4+ hard days in a row. Each line has its number in large type
// with a call (and, where available, text) button right beside it.
const LINES = [
  {
    name: 'Call 911',
    detail: 'If you are in immediate danger',
    display: '911',
    tel: '911',
  },
  {
    name: 'Call 988',
    detail: 'Suicide & Crisis Lifeline · free, 24/7',
    display: '988',
    tel: '988',
    sms: '988',
    smsLabel: 'Text',
  },
  {
    name: 'Call The Trevor Project',
    detail: 'Crisis support for LGBTQ+ young people',
    display: '866-488-7386',
    tel: '8664887386',
    sms: '678678',
    smsLabel: 'Text START',
    smsBody: 'START',
    topics: ['lgbtq'],
  },
];

// A line tagged with topics only shows when the user's own writing points at
// that topic. 911 and 988 are untagged, so they are here for everyone.
const shownLines = (topics) =>
  LINES.filter((line) => !line.topics || line.topics.some((topic) => topics.includes(topic)));

export default function CrisisBanner({ topics = [] }) {
  const lines = shownLines(topics);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="crisis-safety mb-5 rounded-3xl overflow-hidden shadow-xl ring-2 ring-red-300"
    >
      <div className="bg-gradient-to-br from-red-600 via-red-500 to-rose-500 p-5">
        <div className="flex items-start gap-3 mb-1">
          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0"
          >
            <AlertTriangle className="w-6 h-6 text-white" />
          </motion.div>
          <div className="min-w-0">
            <h2 className="text-white font-black text-xl leading-tight">You deserve support right now</h2>
            <p className="text-white/85 text-sm mt-0.5">You are not alone. Reach out to one of these right now — it's free and confidential.</p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {lines.map((line) => (
            <div
              key={line.name}
              className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/25 p-3"
            >
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-base leading-tight">{line.name}</p>
                <p className="text-white font-black text-3xl leading-tight tracking-tight">{line.display}</p>
                <p className="text-white/75 text-xs mt-0.5">{line.detail}</p>
              </div>
              <div className="flex flex-col gap-2 flex-shrink-0">
                <a
                  href={`tel:${line.tel}`}
                  className="flex items-center justify-center gap-1.5 bg-white text-red-600 font-black text-sm px-4 py-2.5 min-w-[92px] rounded-xl shadow hover:bg-red-50 active:scale-95 transition-transform"
                >
                  <Phone className="w-4 h-4" /> Call
                </a>
                {line.sms && (
                  <a
                    href={`sms:${line.sms}${line.smsBody ? `?body=${encodeURIComponent(line.smsBody)}` : ''}`}
                    className="flex items-center justify-center gap-1.5 bg-red-700/60 text-white font-bold text-sm px-4 py-2.5 min-w-[92px] rounded-xl border border-white/30 hover:bg-red-700/80 active:scale-95 transition-transform"
                  >
                    <MessageSquare className="w-4 h-4" /> {line.smsLabel || 'Text'}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-white/85 text-xs mt-4">
          If you can, reach out to a person you trust too — your emergency contact is saved below.
        </p>
      </div>
    </motion.div>
  );
}