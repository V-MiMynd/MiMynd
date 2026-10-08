// Every crisis line the app links to, in one place.
//
// A phone or tablet can hand a tel:/sms: link straight to the dialer. A computer
// has nowhere to send it, so each line also carries the words we show a desktop
// user (desktopNote), what it is there for in plain words (purpose), what to
// send if it is a text line (smsInstruction), and — where the organisation
// offers one — an online chat that works in any browser.
//
// Two more things a line can carry:
//   dialFromBrowser — the full number for the same service, for a line whose
//     advertised number is a short code (988, 741741) that no computer can dial.
//     It is what a browser calling service can actually reach.
//   topics — set only on lines that serve one specific problem. The Crisis
//     Support page shows those only to a user whose own entries point at that
//     topic; a line without topics is always listed.

// The one browser calling service we point at. Google Voice holds up: it opens
// its dialer in the browser and calls US numbers for free. Skype was dropped —
// its web dialer now redirects to Teams, which can't place the call. These
// services also cannot dial short codes (911, 988, text codes), which is why the
// page says so explicitly rather than pretending a laptop can call for help.
export const BROWSER_CALL_SERVICES = [
  {
    id: 'google-voice',
    name: 'Google Voice',
    url: 'https://voice.google.com/',
    note: 'Free calling in your browser — needs a free Google account to set up.',
  },
];

export const EMERGENCY_911 = {
  id: '911',
  name: '911 emergency services',
  purpose: 'For immediate danger — if you or someone else could be hurt right now.',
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
    purpose: 'For suicidal thoughts, a crisis, or any time you need someone to talk to — any age.',
    detail: 'Call or text 988 — 24/7, free, confidential',
    emoji: '📞',
    display: '988',
    telHref: 'tel:988',
    textHref: 'sms:988',
    smsInstruction: 'Text 988',
    web: 'https://988lifeline.org/chat/',
    webLabel: 'Chat online',
    numbers: ['988'],
    dialFromBrowser: '1-800-273-8255',
    desktopNote:
      'Prefer typing? The Lifeline chat opens right here in your browser — no phone needed. Calling or texting 988 works too, from any phone.',
  },
  {
    id: 'crisis-text-line',
    name: 'Crisis Text Line',
    purpose: 'For texting a trained counselor about anything — anxiety, bullying, relationships, self-harm.',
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
    purpose: 'For LGBTQ+ young people — questioning your identity, coming out, or feeling unsafe.',
    detail: 'Call 1-866-488-7386, or text START to 678-678 — 24/7',
    emoji: '🌈',
    display: '1-866-488-7386',
    telHref: 'tel:18664887386',
    textHref: 'sms:678678?body=START',
    smsInstruction: 'Text START to 678-678',
    web: 'https://www.thetrevorproject.org/get-help/',
    webLabel: 'Chat online',
    numbers: ['18664887386', '678678'],
    dialFromBrowser: '1-866-488-7386',
    topics: ['lgbtq'],
    desktopNote:
      'TrevorChat opens in your browser — counselors are there 24/7, no phone needed. You can also call 1-866-488-7386 or text START to 678-678 from a phone.',
  },
  {
    id: 'teen-line',
    name: 'Teen Line',
    purpose: 'For talking it through with another teen — trained and supervised — about anything on your mind.',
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
    id: 'samhsa',
    name: 'SAMHSA Helpline',
    purpose: 'For finding mental health or substance use treatment and support — for you or someone you care about.',
    detail: '1-800-662-4357 — treatment referral, 24/7',
    emoji: '🧑‍⚕️',
    display: '1-800-662-4357',
    telHref: 'tel:18006624357',
    web: null,
    numbers: ['18006624357'],
    dialFromBrowser: '1-800-662-4357',
    topics: ['substance'],
    desktopNote: 'Call 1-800-662-4357 from any phone — free, confidential, 24/7.',
  },
  {
    id: 'neda',
    name: 'National Alliance for Eating Disorders',
    purpose: 'For eating disorder support, body image worries, or asking how to help a friend.',
    detail: '1-866-662-1235 — Mon–Fri 9am–7pm ET',
    emoji: '🍽️',
    display: '1-866-662-1235',
    telHref: 'tel:18666621235',
    web: null,
    numbers: ['18666621235'],
    dialFromBrowser: '1-866-662-1235',
    topics: ['body_image'],
    desktopNote: 'Call 1-866-662-1235 from any phone during their hours.',
  },
  {
    id: 'trans-lifeline',
    name: 'Trans Lifeline',
    purpose: 'For trans and questioning young people — a peer line run by trans people, for trans people.',
    detail: 'Call 1-877-565-8860 — 24/7, peer support',
    emoji: '🫂',
    display: '1-877-565-8860',
    telHref: 'tel:18775658860',
    web: null,
    numbers: ['18775658860'],
    dialFromBrowser: '1-877-565-8860',
    topics: ['lgbtq'],
    desktopNote:
      'Call 1-877-565-8860 from any phone, any hour. They talk to you as a peer, and they will not send anyone to you without your say-so.',
  },
  {
    id: 'lgbt-youth-talkline',
    name: 'LGBT National Youth Talkline',
    purpose: 'For LGBTQ+ young people who want to talk through coming out, family, school, or feeling alone.',
    detail: 'Call 1-800-246-7743 — Mon–Fri 11am–8pm PT, Sat 9am–2pm PT',
    emoji: '☎️',
    display: '1-800-246-7743',
    telHref: 'tel:18002467743',
    web: 'https://lgbthotline.org/youth-talkline/',
    webLabel: 'Chat online',
    numbers: ['18002467743'],
    dialFromBrowser: '1-800-246-7743',
    topics: ['lgbtq'],
    desktopNote:
      'Their chat opens right in your browser. By phone: 1-800-246-7743, weekday afternoons and evenings, plus Saturdays.',
  },
  {
    id: 'love-is-respect',
    name: 'love is respect',
    purpose: 'For dating abuse or a relationship that scares you — or to work out what a healthy one looks like.',
    detail: 'Call 1-866-331-9474, or text LOVEIS to 22522 — 24/7',
    emoji: '💛',
    display: '1-866-331-9474',
    telHref: 'tel:18663319474',
    textHref: 'sms:22522?body=LOVEIS',
    smsInstruction: 'Text LOVEIS to 22522',
    web: 'https://www.loveisrespect.org/',
    webLabel: 'Chat online',
    numbers: ['18663319474', '22522'],
    dialFromBrowser: '1-866-331-9474',
    topics: ['dating_abuse'],
    desktopNote:
      'Their chat is open any hour, in your browser, with the same advocates who answer the phone. Or call 1-866-331-9474 from any phone.',
  },
  {
    id: 'ndvh',
    name: 'National Domestic Violence Hotline',
    purpose: 'For violence or control at home or in a relationship — anywhere you do not feel safe.',
    detail: 'Call 1-800-799-7233, or text START to 88788 — 24/7',
    emoji: '🏠',
    display: '1-800-799-7233',
    telHref: 'tel:18007997233',
    textHref: 'sms:88788?body=START',
    smsInstruction: 'Text START to 88788',
    web: 'https://www.thehotline.org/',
    webLabel: 'Chat online',
    numbers: ['18007997233', '88788'],
    dialFromBrowser: '1-800-799-7233',
    topics: ['dating_abuse', 'home_safety'],
    desktopNote: 'Their chat is open in your browser 24/7. Calling 1-800-799-7233 works from any phone, any hour.',
  },
  {
    id: 'rainn',
    name: 'RAINN National Sexual Assault Hotline',
    purpose: 'For sexual assault or abuse — including if it happened a while ago, or to someone you care about.',
    detail: 'Call 1-800-656-4673, or text HOPE to 64673 — 24/7',
    emoji: '🌱',
    display: '1-800-656-4673',
    telHref: 'tel:18006564673',
    textHref: 'sms:64673?body=HOPE',
    smsInstruction: 'Text HOPE to 64673',
    web: 'https://hotline.rainn.org/online',
    webLabel: 'Chat online',
    numbers: ['18006564673', '64673'],
    dialFromBrowser: '1-800-656-4673',
    topics: ['sexual_assault'],
    desktopNote:
      'Their chat opens in your browser and a real person answers 24/7. You can also call 1-800-656-4673 or text HOPE to 64673 from a phone.',
  },
  {
    id: 'runaway',
    name: 'National Runaway Safeline',
    purpose: 'For thinking about running away, having nowhere to stay, or trouble at home you want out of.',
    detail: 'Call or text 1-800-786-2929 — 24/7, free, confidential',
    emoji: '🧭',
    display: '1-800-786-2929',
    telHref: 'tel:18007862929',
    textHref: 'sms:18007862929',
    smsInstruction: 'Text 1-800-786-2929',
    web: 'https://www.1800runaway.org/',
    webLabel: 'Visit their site',
    numbers: ['18007862929'],
    dialFromBrowser: '1-800-786-2929',
    topics: ['home_safety'],
    desktopNote: 'Call or text 1-800-786-2929 from any phone, any hour — free, confidential, and they listen first.',
  },
  {
    id: 'nami',
    name: 'NAMI HelpLine',
    purpose: 'For questions about mental health — what you are feeling, what help looks like, or how to support a friend.',
    detail: 'Call 1-800-950-6264, or text NAMI to 62640 — weekdays',
    emoji: '📖',
    display: '1-800-950-6264',
    telHref: 'tel:18009506264',
    textHref: 'sms:62640?body=NAMI',
    smsInstruction: 'Text NAMI to 62640',
    web: 'https://www.nami.org/help',
    webLabel: 'More from NAMI',
    numbers: ['18009506264', '62640'],
    dialFromBrowser: '1-800-950-6264',
    desktopNote:
      'Call 1-800-950-6264 or text NAMI to 62640 on weekdays. Their site answers a lot of the everyday questions in plain words too.',
  },
  {
    id: '211',
    name: '211 Helpline',
    purpose: 'For everyday help near you — food, somewhere to stay, money worries, transport, or care for your family.',
    detail: 'Call 211, or text your ZIP code to 898211 — 24/7',
    emoji: '📍',
    display: '211',
    telHref: 'tel:211',
    textHref: 'sms:898211',
    smsInstruction: 'Text your ZIP code to 898211',
    web: 'https://www.211.org/',
    webLabel: 'Search their site',
    numbers: ['211', '898211'],
    topics: ['basic_needs'],
    desktopNote:
      '211 answers by phone and text, so it needs a phone. On a computer, 211.org searches the same local help by ZIP code.',
  },
];

// The chat any browser can open, used wherever a text-only line needs a route a
// computer can actually use.
export const LIFELINE_CHAT = HOTLINES.find((line) => line.id === '988');

// Lines for children rather than teenagers. They belong to the app's age gate —
// the screens shown to someone MiMynd has to turn away — not to the Crisis
// Support page, so they are deliberately kept out of HOTLINES; they are in
// ALL_LINES so that a tap on a computer still opens the copy/chat panel.
export const KID_LINES = [
  {
    id: 'boystown',
    name: 'Boys Town National Hotline',
    purpose: 'For kids and teens with any problem at all — family, school, friends, or how you are feeling.',
    detail: 'Call 1-800-448-3000 — 24/7, for any problem, big or small',
    emoji: '🛟',
    display: '1-800-448-3000',
    telHref: 'tel:18004483000',
    numbers: ['18004483000'],
    dialFromBrowser: '1-800-448-3000',
    desktopNote:
      'Call 1-800-448-3000 from any phone, any hour. They talk to kids, and to parents too.',
  },
  {
    id: 'childhelp',
    name: 'Childhelp National Child Abuse Hotline',
    purpose: 'For abuse or neglect, if you feel unsafe at home, or to get help for a friend.',
    detail: 'Call or text 1-800-422-4453 — 24/7, confidential',
    emoji: '🫶',
    display: '1-800-422-4453',
    telHref: 'tel:18004224453',
    textHref: 'sms:18004224453',
    numbers: ['18004224453'],
    dialFromBrowser: '1-800-422-4453',
    desktopNote: 'Call or text 1-800-422-4453 — it is free, private and open any hour.',
  },
];

// Every line a teenager can actually use, in the order the Crisis Support page
// lists them. Nothing here is hidden behind a topic match: a teen should never
// have to guess that a service exists. A line's topics now only mark it as
// relevant to that user, never remove it from the page. The lines kept for
// younger children stay on the age gate, except these two, which serve teens
// as well as kids.
export const TEEN_LINES = [
  ...[
    '988', 'crisis-text-line', 'teen-line', 'trevor', 'trans-lifeline', 'lgbt-youth-talkline',
    'love-is-respect', 'ndvh', 'rainn', 'runaway', 'neda', 'samhsa', 'nami', '211',
  ].map((id) => HOTLINES.find((line) => line.id === id)),
  ...['boystown', 'childhelp'].map((id) => KID_LINES.find((line) => line.id === id)),
].filter(Boolean);

// The original Lifeline number still printed on old posters; it now routes to 988.
const LEGACY_LIFELINE = {
  id: 'lifeline-1800',
  name: 'the Suicide & Crisis Lifeline',
  purpose: 'For suicidal thoughts or any crisis — this old number still reaches the Lifeline.',
  display: '1-800-273-8255',
  numbers: ['18002738255'],
  dialFromBrowser: '1-800-273-8255',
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

// True when the same service also answers on a full number a browser calling
// service can reach. Short codes (911, 988, 741741, 839863, 678678) have no such
// route, so for those the honest answer is a phone or the online chat.
export function canDialFromBrowser(line) {
  return Boolean(line?.dialFromBrowser);
}