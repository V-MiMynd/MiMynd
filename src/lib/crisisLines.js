// Every crisis line the app links to, in one place.
//
// A phone or tablet can hand a tel:/sms: link straight to the dialer. A computer
// has nowhere to send it, so each line also carries the words we show a desktop
// user (desktopNote), what to send if it is a text line (smsInstruction), and —
// where the organisation offers one — an online chat that works in any browser.

export const EMERGENCY_911 = {
  id: '911',
  name: '911 emergency services',
  display: '911',
  numbers: ['911'],
  web: null,
  smsInstruction: null,
  desktopNote:
    '911 reaches the same dispatchers from any phone — even one with no plan, no SIM card, or an empty balance. If there is no phone near you at all, ask someone nearby to call for you.',
};

export const HOTLINES = [
  {
    id: '988',
    name: '988 Suicide & Crisis Lifeline',
    detail: 'Call or text 988 — 24/7, free, confidential',
    emoji: '📞',
    display: '988',
    telHref: 'tel:988',
    textHref: 'sms:988',
    smsInstruction: 'Text 988',
    web: 'https://988lifeline.org/chat/',
    webLabel: 'Chat online',
    numbers: ['988'],
    desktopNote:
      'Prefer typing? The Lifeline chat opens right here in your browser — no phone needed. Calling or texting 988 works too, from any phone.',
  },
  {
    id: 'crisis-text-line',
    name: 'Crisis Text Line',
    detail: 'Text HELLO to 741741',
    emoji: '💬',
    display: '741741',
    textHref: 'sms:741741?body=HELLO',
    smsInstruction: 'Text HELLO to 741741',
    web: null,
    numbers: ['741741'],
    desktopNote:
      'This one is text only, so it needs a phone. On a computer, the Lifeline chat (988) or The Trevor Project chat are both open in your browser right now.',
  },
  {
    id: 'trevor',
    name: 'Trevor Project (LGBTQ+)',
    detail: 'Call 1-866-488-7386, or text START to 678-678 — 24/7',
    emoji: '🌈',
    display: '1-866-488-7386',
    telHref: 'tel:18664887386',
    textHref: 'sms:678678?body=START',
    smsInstruction: 'Text START to 678-678',
    web: 'https://www.thetrevorproject.org/get-help/',
    webLabel: 'Chat online',
    numbers: ['18664887386', '678678'],
    desktopNote:
      'TrevorChat opens in your browser — counselors are there 24/7, no phone needed. You can also call 1-866-488-7386 or text START to 678-678 from a phone.',
  },
  {
    id: 'teen-line',
    name: 'Teen Line',
    detail: 'Text TEEN to 839863 (6–10pm PT)',
    emoji: '🌙',
    display: '839863',
    textHref: 'sms:839863?body=TEEN',
    smsInstruction: 'Text TEEN to 839863',
    web: null,
    numbers: ['839863'],
    desktopNote: 'Teen Line is reached by text, so it needs a phone. The 988 chat stays open in your browser any hour.',
  },
  {
    id: 'veterans',
    name: 'Veterans Crisis Line',
    detail: 'Call 988 then press 1, or text 838255',
    emoji: '🎖️',
    display: '988',
    telHref: 'tel:988',
    textHref: 'sms:838255',
    smsInstruction: 'Text 838255',
    web: null,
    numbers: ['838255'],
    desktopNote: 'Dial 988 from any phone and press 1, or text 838255.',
  },
  {
    id: 'samhsa',
    name: 'SAMHSA Helpline',
    detail: '1-800-662-4357 — treatment referral, 24/7',
    emoji: '🧑‍⚕️',
    display: '1-800-662-4357',
    telHref: 'tel:18006624357',
    web: null,
    numbers: ['18006624357'],
    desktopNote: 'Call 1-800-662-4357 from any phone — free, confidential, 24/7.',
  },
  {
    id: 'neda',
    name: 'National Alliance for Eating Disorders',
    detail: '1-866-662-1235 — Mon–Fri 9am–7pm ET',
    emoji: '🍽️',
    display: '1-866-662-1235',
    telHref: 'tel:18666621235',
    web: null,
    numbers: ['18666621235'],
    desktopNote: 'Call 1-866-662-1235 from any phone during their hours.',
  },
];

// Lines for children rather than teenagers. They belong to the app's age gate —
// the screens shown to someone MiMynd has to turn away — not to the Crisis
// Support page, so they are deliberately kept out of HOTLINES; they are in
// ALL_LINES so that a tap on a computer still opens the copy/chat panel.
export const KID_LINES = [
  {
    id: 'boystown',
    name: 'Boys Town National Hotline',
    detail: 'Call 1-800-448-3000 — 24/7, for any problem, big or small',
    emoji: '🛟',
    display: '1-800-448-3000',
    telHref: 'tel:18004483000',
    numbers: ['18004483000'],
    desktopNote:
      'Call 1-800-448-3000 from any phone, any hour. They talk to kids, and to parents too.',
  },
  {
    id: 'childhelp',
    name: 'Childhelp National Child Abuse Hotline',
    detail: 'Call or text 1-800-422-4453 — 24/7, confidential',
    emoji: '🫶',
    display: '1-800-422-4453',
    telHref: 'tel:18004224453',
    textHref: 'sms:18004224453',
    numbers: ['18004224453'],
    desktopNote: 'Call or text 1-800-422-4453 — it is free, private and open any hour.',
  },
];

// The original Lifeline number still printed on old posters; it now routes to 988.
const LEGACY_LIFELINE = {
  id: 'lifeline-1800',
  name: 'the Suicide & Crisis Lifeline',
  display: '1-800-273-8255',
  numbers: ['18002738255'],
  web: 'https://988lifeline.org/chat/',
  webLabel: 'Chat online',
  smsInstruction: null,
  desktopNote:
    'That older number now connects to 988 — calling or texting 988 is the quickest way to reach them. Their chat opens in your browser too.',
};

const ALL_LINES = [EMERGENCY_911, ...HOTLINES, ...KID_LINES, LEGACY_LIFELINE];

const digitsOf = (value) => String(value || '').replace(/\D/g, '');

// The line a tapped tel:/sms: link points at, or null for anything else — such as
// a personal contact's number — so only crisis numbers get the desktop panel.
export function crisisLineFor(number) {
  const digits = digitsOf(number);
  if (!digits) return null;
  return ALL_LINES.find((line) => line.numbers.includes(digits)) || null;
}