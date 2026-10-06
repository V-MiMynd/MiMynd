// What MiMynd offers the people it isn't built for.
//
// MiMynd is made for teenagers, 13–17. When the age gate works out that someone
// is younger or older than that, they can't come in — so these screens owe them
// something useful instead of a dead end: crisis lines that work for their age,
// and real apps that do fit them. Phone numbers all live in lib/crisisLines.js,
// so this file only carries the app suggestions and the answers to the question
// the gate asks a younger visitor.

// Suggested for someone past their teens. All long-running, well-known services.
export const ADULT_APPS = [
  { name: 'Wysa', what: 'An AI companion for stress, worry and low mood, with real coaches if you want one.' },
  { name: '7 Cups', what: 'Free trained listeners, any hour, plus moderated support groups.' },
  { name: 'Talkspace', what: 'Therapy by message, voice or video with a licensed therapist.' },
  { name: 'BetterHelp', what: 'Therapy matched to whatever you want help with.' },
  { name: 'Headspace', what: 'Guided meditation, breathing exercises and sleep wind-downs.' },
  { name: 'Calm', what: 'Meditation, breathing and sleep stories for winding down.' },
];

// The one question the gate asks anyone under 13, and a different answer for
// each way they reply — so the help they get matches what they came for.
export const KID_REASONS = [
  {
    id: 'calm',
    emoji: '🌊',
    label: 'Big feelings I want to calm down',
    reply:
      'That is a really good reason to look for help. Slow breathing and quiet apps can help in the moment — and it helps more, and for longer, to tell a grown-up you trust what the big feelings are about.',
    apps: [
      { name: 'Calm', what: 'Breathe along with the screen when feelings get loud.' },
      { name: 'Headspace', what: 'Its Kids section has short meditations and wind-downs made for your age.' },
      { name: 'Breathe, Think, Do with Sesame', what: 'A gentle Sesame Street app for when something feels too big.' },
    ],
  },
  {
    id: 'sad',
    emoji: '🌧️',
    label: 'I feel sad or worried a lot',
    reply:
      'Feeling sad or worried a lot is heavy to carry on your own, and it is not your fault. Please tell a parent or carer, or a teacher or school counsellor — you deserve someone helping you with it.',
    apps: [
      { name: 'Calm', what: 'Calming sounds and breathing for worried moments.' },
      { name: 'Headspace', what: 'Short exercises for worry in its Kids section.' },
      { name: 'Breathe, Think, Do with Sesame', what: 'Helps you practise staying steady when something goes wrong.' },
    ],
  },
  {
    id: 'unsafe',
    emoji: '🛟',
    label: "I don't feel safe, or someone is hurting me",
    reply:
      'You have done nothing wrong, and this is not something you should have to handle alone. Please tell an adult you trust as soon as you can. If you are in danger right now, call 911. The Childhelp line below is for exactly this, and it is private.',
    apps: [],
    childhelp: true,
  },
  {
    id: 'friend',
    emoji: '🤝',
    label: 'I want to help a friend',
    reply:
      'That is a kind thing to do, and it is also a lot to carry by yourself. The most helpful thing is to tell a grown-up who can act on it — a parent, carer or teacher — rather than keeping it secret.',
    apps: [],
    childhelp: true,
  },
  {
    id: 'other',
    emoji: '💭',
    label: 'Something else',
    reply:
      'Whatever it is, you do not have to work it out on your own. A parent, carer, or someone at school is the best place to start.',
    apps: [
      { name: 'Calm', what: 'Breathing and quiet sounds when things feel like a lot.' },
      { name: 'Headspace', what: 'Short, friendly exercises for your age.' },
    ],
  },
];