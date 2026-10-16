import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, RefreshCw, CheckCircle2, Circle, Sparkles, ChevronDown, Trophy, Leaf, Zap, Wind, BookOpen, Link as LinkIcon, Target, FileText, GraduationCap, AlertTriangle, ClipboardList, Palmtree, Sun, Moon, Heart, Brain, Timer, Hourglass, Coffee, Pencil, Hand, Footprints, Droplet, Music, Users, Folder, Star, Bird, Flower, Image as ImageIcon, Flame, Mountain, Gift, Trees, Snowflake, Shield, Layers, Ban, Smartphone, ArrowRight, Waves, Smile, Calendar, Drama } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MODES } from '@/components/SchoolEventMode';
import { getActiveSchoolWeek, setActiveSchoolWeek, subscribeToSchoolWeek } from '@/lib/schoolWeek';
import { addBiomeCurrency, getBiome } from '@/lib/biomeCurrency';
import confetti from 'canvas-confetti';
import ConfirmDoneDialog from '@/components/school/ConfirmDoneDialog';
import CopingToolRunner from '@/components/CopingToolRunner';
import ProductivityTools from '@/components/school/ProductivityTools';
import useAwardLeaves from '@/hooks/useAwardLeaves';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/PullToRefreshIndicator';
import SchoolHolidayPlanner from '@/components/school/SchoolHolidayPlanner';

// ─── MEMES / ENCOURAGEMENT ───────────────────────────────────────────────────
const FINALS_MEMES = [
  { Icon: Flame, text: '"I will not fail. I refuse." — you, probably' },
  { Icon: Brain, text: 'Your brain is literally a supercomputer. You got this.' },
  { Icon: Coffee, text: 'Every cup of coffee is a battle cry.' },
  { Icon: Flame, text: 'The person who finishes finals is the strongest person alive.' },
  { Icon: Smile, text: '"Sleep? In this economy?" — finals week mood' },
  { Icon: Shield, text: 'You have survived every difficult thing so far. This is next.' },
  { Icon: Star, text: 'Future you is already celebrating. Go meet them.' },
  { Icon: Sparkles, text: 'Done is better than perfect. Get it on the page.' },
  { Icon: Heart, text: 'Be kind to yourself today. Tough is not the same as mean.' },
  { Icon: Sun, text: 'One more page. One more problem. That\'s how mountains move.' },
  { Icon: Coffee, text: 'Hydrate. Eat something. You\'re not a machine — you\'re better.' },
  { Icon: Trophy, text: 'When this is over, you get to rest. Let that pull you forward.' },
  { Icon: Moon, text: 'Sleep > cramming. The night before is for rest, not panic.' },
  { Icon: Smile, text: 'Your grade is one snapshot. You are the whole movie.' },
];

// ─── BREAK CHALLENGES (one unique set per month) ──────────────────────────────
// Each month gets its own 7-day challenge set so the break tab always feels
// fresh and seasonal — no two months share the same challenges.
const MONTHLY_BREAK_CHALLENGES = [
  // January
  [
    { id: 'c1', Icon: Snowflake, text: 'Build a snowman or make paper snowflakes' },
    { id: 'c2', Icon: Coffee, text: 'Try a new hot drink recipe at home' },
    { id: 'c3', Icon: Pencil, text: 'Write down 3 goals for the year — just for you' },
    { id: 'c4', Icon: Flower, text: 'Get a small plant and learn how to care for it' },
    { id: 'c5', Icon: Star, text: 'Stargaze for 10 minutes one clear night' },
    { id: 'c6', Icon: Users, text: 'Host a cozy board game night at home' },
    { id: 'c7', Icon: Moon, text: 'Try one week of screen-free evenings after 8pm' },
  ],
  // February
  [
    { id: 'c1', Icon: Heart, text: 'Write a kind note to someone you love — and give it to them' },
    { id: 'c2', Icon: Coffee, text: 'Bake something sweet to share with a friend' },
    { id: 'c3', Icon: Pencil, text: 'Make a playlist of songs that make you feel loved' },
    { id: 'c4', Icon: Users, text: 'Reach out to a friend you haven\'t talked to in a month' },
    { id: 'c5', Icon: Flower, text: 'Press a flower or leaf inside a book' },
    { id: 'c6', Icon: Moon, text: 'Have a solo movie night with your favorite comfort film' },
    { id: 'c7', Icon: Sun, text: 'Take a 15-minute walk during the brightest part of the day' },
  ],
  // March
  [
    { id: 'c1', Icon: Flower, text: 'Spot the first sign of spring and photograph it' },
    { id: 'c2', Icon: Footprints, text: 'Take a walk somewhere you\'ve never been in your town' },
    { id: 'c3', Icon: Pencil, text: 'Spring clean one drawer or shelf' },
    { id: 'c4', Icon: Bird, text: 'Listen for 3 different bird calls this week' },
    { id: 'c5', Icon: Users, text: 'Plan a picnic with someone for when it warms up' },
    { id: 'c6', Icon: Sun, text: 'Eat lunch outside one day' },
    { id: 'c7', Icon: BookOpen, text: 'Read a book outside for 20 minutes' },
  ],
  // April
  [
    { id: 'c1', Icon: Flower, text: 'Plant a seed or start a small herb garden' },
    { id: 'c2', Icon: Droplet, text: 'Pick up 5 pieces of litter on a walk' },
    { id: 'c3', Icon: Footprints, text: 'Explore a new park or trail' },
    { id: 'c4', Icon: Sun, text: 'Have a picnic or eat a meal outside' },
    { id: 'c5', Icon: Pencil, text: 'Draw or paint something from nature' },
    { id: 'c6', Icon: Bird, text: 'Try to identify 3 birds you see this week' },
    { id: 'c7', Icon: Users, text: 'Do one small Earth-friendly act with a friend' },
  ],
  // May
  [
    { id: 'c1', Icon: Sun, text: 'Eat breakfast outside one morning' },
    { id: 'c2', Icon: Flower, text: 'Pick or buy flowers for someone, just because' },
    { id: 'c3', Icon: Footprints, text: 'Take a "long way home" walk once' },
    { id: 'c4', Icon: Heart, text: 'Write a thank-you note to a teacher who helped you' },
    { id: 'c5', Icon: Users, text: 'Plan a small end-of-year hangout with friends' },
    { id: 'c6', Icon: Pencil, text: 'Make a summer bucket list of 10 things' },
    { id: 'c7', Icon: Moon, text: 'Watch the sunset one evening, phone-free' },
  ],
  // June
  [
    { id: 'c1', Icon: Waves, text: 'Go swimming or run through a sprinkler' },
    { id: 'c2', Icon: Sun, text: 'Watch the sunrise one morning (nap after if you need)' },
    { id: 'c3', Icon: Footprints, text: 'Go on a bike ride or long walk somewhere new' },
    { id: 'c4', Icon: Star, text: 'Have a stargazing night with snacks' },
    { id: 'c5', Icon: Mountain, text: 'Visit a local park and have a picnic' },
    { id: 'c6', Icon: Users, text: 'Get ice cream with a friend you\'ve missed' },
    { id: 'c7', Icon: Droplet, text: 'Spend 30 minutes outside with no phone' },
  ],
  // July
  [
    { id: 'c1', Icon: Sun, text: 'Have a water-balloon or water-gun fight' },
    { id: 'c2', Icon: Footprints, text: 'Go for a sunset walk' },
    { id: 'c3', Icon: Bird, text: 'Try to spot 3 different birds this week' },
    { id: 'c4', Icon: Waves, text: 'Visit a beach, lake, or pool and actually swim' },
    { id: 'c5', Icon: Users, text: 'Host a small summer snack night with friends' },
    { id: 'c6', Icon: Pencil, text: 'Write a postcard or letter to someone far away' },
    { id: 'c7', Icon: Moon, text: 'Camp out in your backyard (or living room) one night' },
  ],
  // August
  [
    { id: 'c1', Icon: Sun, text: 'Spend a full morning outside before the day gets busy' },
    { id: 'c2', Icon: Pencil, text: 'Organize your school supplies and bag for the new year' },
    { id: 'c3', Icon: BookOpen, text: 'Read one book just for fun before school starts' },
    { id: 'c4', Icon: Users, text: 'Make plans with a friend for the first week of school' },
    { id: 'c5', Icon: Footprints, text: 'Take a "last days of summer" walk to a favorite spot' },
    { id: 'c6', Icon: Heart, text: 'Write down one thing you\'re proud of from this summer' },
    { id: 'c7', Icon: Droplet, text: 'Drink a full glass of water first thing every morning' },
  ],
  // September
  [
    { id: 'c1', Icon: BookOpen, text: 'Set up a tidy study spot you actually like' },
    { id: 'c2', Icon: Pencil, text: 'Write down one goal for this school year' },
    { id: 'c3', Icon: Users, text: 'Introduce yourself to someone new in one class' },
    { id: 'c4', Icon: Flower, text: 'Press a leaf as the season starts to change' },
    { id: 'c5', Icon: Footprints, text: 'Walk a new route to school or home' },
    { id: 'c6', Icon: Coffee, text: 'Try a new focus playlist while studying' },
    { id: 'c7', Icon: Moon, text: 'Pick a consistent bedtime and stick to it for a week' },
  ],
  // October
  [
    { id: 'c1', Icon: Leaf, text: 'Go on a walk and collect 5 different colored leaves' },
    { id: 'c2', Icon: Users, text: 'Help your family prepare a meal from scratch' },
    { id: 'c3', Icon: Flame, text: 'Carve or decorate a pumpkin' },
    { id: 'c4', Icon: Pencil, text: 'Write down 10 things you are genuinely thankful for' },
    { id: 'c5', Icon: Sun, text: 'Visit a local farm, orchard, or farmer\'s market' },
    { id: 'c6', Icon: BookOpen, text: 'Play a board game with family or friends' },
    { id: 'c7', Icon: Coffee, text: 'Try a seasonal drink at a coffee shop you\'ve never been to' },
  ],
  // November
  [
    { id: 'c1', Icon: Heart, text: 'Write a thank-you note to someone you appreciate' },
    { id: 'c2', Icon: Users, text: 'Help cook a meal for someone at home' },
    { id: 'c3', Icon: Pencil, text: 'List 3 things you\'re grateful for each day this week' },
    { id: 'c4', Icon: Flower, text: 'Bring flowers or a small gift to a neighbor' },
    { id: 'c5', Icon: Footprints, text: 'Take a gratitude walk — think of good things as you go' },
    { id: 'c6', Icon: BookOpen, text: 'Read a book by a window with a hot drink' },
    { id: 'c7', Icon: Droplet, text: 'Make a "thankful jar" and add a note each day' },
  ],
  // December
  [
    { id: 'c1', Icon: Snowflake, text: 'Build a snowman (or make paper snowflakes if no snow)' },
    { id: 'c2', Icon: Gift, text: 'Write a heartfelt note or make a small gift for someone' },
    { id: 'c3', Icon: Flame, text: 'Have a cozy movie night with blankets and snacks' },
    { id: 'c4', Icon: Coffee, text: 'Bake cookies with someone at home' },
    { id: 'c5', Icon: Star, text: 'Go for a night walk and look at holiday lights' },
    { id: 'c6', Icon: Users, text: 'Call or FaceTime a relative or friend far away' },
    { id: 'c7', Icon: Moon, text: 'Have one fully screen-free evening this week' },
  ],
];

function getBreakChallenges() {
  const month = new Date().getMonth(); // 0-indexed
  return MONTHLY_BREAK_CHALLENGES[month] || MONTHLY_BREAK_CHALLENGES[0];
}


// ─── TAB CONFIGS ──────────────────────────────────────────────────────────────
const TABS = {
  finals: ['encourage', 'productivity', 'destress', 'holidays'],
  ap_season: ['study', 'destress', 'resources', 'holidays'],
  test_tomorrow: ['tonight', 'destress', 'holidays'],
  project_week: ['plan', 'destress', 'holidays'],
  on_break: ['challenges', 'destress', 'holidays'],
  game_tomorrow: ['prep', 'calm', 'holidays'],
  audition_tomorrow: ['prep', 'calm', 'holidays'],
  normal: ['productivity', 'destress', 'habits', 'holidays'],
};

const TAB_LABELS = {
  encourage: 'Encouragement',
  productivity: 'Productivity',
  destress: 'De-Stress',
  study: 'Study Tips',
  resources: 'Resources',
  tonight: 'Tonight',
  plan: 'Project Plan',
  challenges: 'Break Challenge',
  habits: 'Habits',
  prep: 'Prep',
  calm: 'Calm Down',
  holidays: 'Plan Ahead',
};
const TAB_ICONS = {
  encourage: Sparkles, productivity: Zap, destress: Wind, study: BookOpen,
  resources: LinkIcon, tonight: Moon, plan: ClipboardList, challenges: Target, habits: Leaf,
  prep: ClipboardList, calm: Wind, holidays: Calendar,
};

// ─── TAB CONTENT ──────────────────────────────────────────────────────────────

function EncouragementTab() {
  const [memeIdx, setMemeIdx] = useState(0);
  const meme = FINALS_MEMES[memeIdx];
  return (
    <div className="space-y-4">
      <motion.div
        key={memeIdx}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-primary/10 border border-primary/20 rounded-2xl p-5 text-center"
      >
        <div className="flex justify-center mb-3"><meme.Icon className="w-10 h-10 text-primary" /></div>
        <p className="text-primary font-bold text-base leading-snug">{meme.text}</p>
      </motion.div>
      <Button
        onClick={() => setMemeIdx(i => (i + 1) % FINALS_MEMES.length)}
        variant="outline"
        className="w-full"
      >
        <RefreshCw className="w-4 h-4 mr-2" /> Next one
      </Button>
      <div className="space-y-2">
        {[
          'Remember: one exam does not define your future.',
          'Your effort matters more than the grade.',
          'You\'ve made it through every hard thing so far.',
          'Take it one question, one hour, one day at a time.',
          'Comparison is the thief of joy — run your own race.',
          'A 5-minute break now saves 20 minutes of fog later. Take it.',
          'You are allowed to be proud of showing up, even before the result.',
          'Nervous excitement and fear feel the same. Call it excitement.',
          'Progress, not perfection. A messy page beats a blank one.',
        ].map((tip, i) => (
          <div key={i} className="flex items-start gap-2 bg-primary/5 rounded-xl px-4 py-3">
            <Sparkles className="w-4 h-4 text-primary/60 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/80 font-medium">{tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductivityTab({ context = 'normal' }) {
  if (context !== 'finals') {
    return <ProductivityTools />;
  }
  const tips = [
    { Icon: Timer, title: 'Pomodoro Method', desc: 'Study 25 mins → 5 min break. After 4 rounds, take a 20 min break.' },
    { Icon: Pencil, title: 'Brain Dump First', desc: 'Write everything you remember about the topic without looking at notes.' },
    { Icon: Hourglass, title: 'Phone in Another Room', desc: 'Even having it face-down reduces focus. Put it away completely.' },
    { Icon: Sun, title: 'Study in the Morning', desc: 'Your brain consolidates memory overnight — mornings are peak retention time.' },
  ];

  return (
    <div className="space-y-3">
      {tips.map((tip, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          className="bg-card border border-border rounded-2xl p-4 flex gap-3 items-start"
        >
          <tip.Icon className="w-6 h-6 flex-shrink-0 text-primary" />
          <div>
            <p className="font-bold text-foreground text-sm">{tip.title}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{tip.desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

const DESTRESS_STORAGE_KEY = 'destress_done_today';
const DESTRESS_LEAF_KEY = 'destress_leaves_claimed_date';

function DeStressTab() {
  const queryClient = useQueryClient();
  // Tools are now backed by real coping-tool IDs so they launch the SAME
  // interactive animations used on the Coping page (box breathing circle,
  // 5-4-3-2-1 grounding, movement timer, etc.).
  const tools = [
    { id: 'box-breathing', Icon: Wind, title: 'Box Breathing', description: 'Inhale 4s → Hold 4s → Exhale 4s → Hold 4s. Repeat 4x.',
      instructions: ['Breathe in for 4 counts', 'Hold for 4 counts', 'Breathe out for 4 counts', 'Hold for 4 counts', 'Repeat 4 times'] },
    { id: '5-4-3-2-1-grounding', Icon: Hand, title: '5-4-3-2-1 Grounding', description: '5 you see, 4 hear, 3 touch, 2 smell, 1 taste — anchor in the present.',
      instructions: ['Name 5 things you can see', 'Name 4 things you can touch', 'Name 3 things you can hear', 'Name 2 you smell', 'Name 1 you taste'] },
    { id: 'movement-boost', Icon: Footprints, title: '10-Minute Walk', description: 'Step outside. No phone. Let your mind wander. It works.',
      instructions: ['Go for a 5–10 minute walk', 'Leave your phone in your pocket', 'Notice colors, sounds, smells', 'Any movement counts'] },
    { id: 'cold-shower', Icon: Droplet, title: 'Cold Water Reset', description: 'Splash cold water on your face or wrists. Instantly lowers heart rate.',
      instructions: ['Shower at normal temp first', 'Gradually reduce to cold for the last 30–90 seconds', 'Breathe slowly throughout'] },
    { id: 'meditation-mindfulness', Icon: Music, title: 'Music / Mindful Pause', description: 'Put on one song you love loudly and just… feel it.',
      instructions: ['Pick a song that shifts your mood', 'Listen on full volume', 'Close your eyes and notice what lifts'] },
    { id: 'worry-time', Icon: Pencil, title: 'Worry Dump', description: 'Write every worry down. Getting it out of your head reduces anxiety instantly.',
      instructions: ['Note down each worry as it comes', 'No filtering — get it all out', 'When the timer ends, close the list'] },
  ];

  const today = new Date().toDateString();
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DESTRESS_STORAGE_KEY) || '{}');
      return saved.date === today ? (saved.ids || []) : [];
    } catch { return []; }
  });
  const [leafToast, setLeafToast] = useState(null);
  const [activeTool, setActiveTool] = useState(null);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user
  });

  const awardLeaves = useMutation({
    mutationFn: async (amount) => {
      if (!profile) return;
      await base44.entities.UserProfile.update(profile.id, { balances: addBiomeCurrency(profile, amount).balances });
    },
    onSuccess: (_, amount) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setLeafToast(`+${amount} earned!`);
      setTimeout(() => setLeafToast(null), 2500);
    }
  });

  // Opening a tool now launches the interactive animation runner. When the
  // runner closes via "I Did It", it already awards +10 leaves internally — so
  // here we just mark it done and award the +5 destress bonus for the day.
  const markDone = (id) => {
    if (done.includes(id)) return;
    const updated = [...done, id];
    setDone(updated);
    localStorage.setItem(DESTRESS_STORAGE_KEY, JSON.stringify({ date: today, ids: updated }));
    const claimedDate = localStorage.getItem(DESTRESS_LEAF_KEY);
    if (claimedDate !== today + '_' + id) {
      localStorage.setItem(DESTRESS_LEAF_KEY, today + '_' + id);
      awardLeaves.mutate(5);
    }
  };

  const handleTap = (t) => {
    setActiveTool(t);
  };

  const handleRunnerClose = () => {
    setActiveTool(null);
  };

  const handleRunnerComplete = () => {
    if (activeTool) markDone(activeTool.id);
  };

  const completedCount = done.length;

  return (
    <>
      <CopingToolRunner
        tool={activeTool}
        onClose={handleRunnerClose}
        onComplete={handleRunnerComplete}
      />
      <div className="space-y-4">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl px-4 py-3 flex items-center gap-3">
          <Leaf className="w-5 h-5 text-primary flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-bold text-primary/80">Tap any tool to run it live — earn 5 each (animation earns +10)</p>
            <div className="mt-1.5 h-1.5 bg-primary/10 rounded-full overflow-hidden">
              <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(completedCount / tools.length) * 100}%` }} transition={{ duration: 0.4 }} />
            </div>
          </div>
          <span className="text-sm font-black text-primary">{completedCount}/{tools.length}</span>
        </div>

        {leafToast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="text-center text-sm font-bold text-primary bg-primary/10 rounded-xl py-2">
            {leafToast}
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {tools.map((t, i) => {
            const isDone = done.includes(t.id);
            return (
              <motion.button key={t.id} onClick={() => handleTap(t)} whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`relative text-left rounded-2xl p-4 border-2 transition-all ${
                  isDone
                    ? 'bg-primary/10 border-primary/40 shadow-sm'
                    : 'bg-card border-border shadow-sm hover:border-primary/30'
                }`}>
                {isDone && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div className="flex items-center gap-1 mb-2">
                  <t.Icon className="w-6 h-6 text-primary" />
                  <span className="text-[10px] font-bold text-primary/60 ml-auto inline-flex items-center gap-0.5">▶ Run</span>
                </div>
                <p className={`font-bold text-xs mb-1 ${isDone ? 'text-primary' : 'text-foreground'}`}>{t.title}</p>
                <p className="text-xs leading-snug text-muted-foreground">{t.description}</p>
                {isDone && <p className="text-xs font-bold text-primary mt-2 inline-flex items-center gap-0.5">✓ Done · +5</p>}
              </motion.button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function StudyTipsTab() {
  return (
    <div className="space-y-3">
      {[
        { Icon: RefreshCw, title: 'Active Recall', desc: 'Close your notes and try to recall everything. Then check. This beats re-reading 5x.' },
        { Icon: Calendar, title: 'Spaced Repetition', desc: 'Review material after 1 day, 3 days, 1 week. Each gap strengthens memory.' },
        { Icon: BookOpen, title: 'Past FRQs', desc: 'For AP exams, practicing old free response questions is the single best prep.' },
        { Icon: Users, title: 'Teach Someone', desc: 'Explain a concept to a friend or even to yourself out loud. Gaps show fast.' },
        { Icon: Brain, title: 'Mix Subjects', desc: 'Interleaving (switching subjects) feels harder but builds deeper understanding.' },
      ].map((t, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
          className="bg-card border border-border rounded-2xl p-4 flex gap-3 items-start">
          <t.Icon className="w-6 h-6 flex-shrink-0 text-primary" />
          <div>
            <p className="font-bold text-foreground text-sm">{t.title}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{t.desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ResourcesTab() {
  const links = [
    { name: 'Khan Academy AP', url: 'https://www.khanacademy.org/test-prep/ap', desc: 'Free practice for every AP subject', Icon: BookOpen },
    { name: 'AP Classroom', url: 'https://myap.collegeboard.org', desc: 'College Board\'s official AP resources', Icon: GraduationCap },
    { name: 'Albert.io AP Practice', url: 'https://www.albert.io/ap', desc: 'Thousands of AP practice questions', Icon: Target },
    { name: 'Quizlet AP Sets', url: 'https://quizlet.com/subject/ap-exams/', desc: 'Community flashcard sets for every exam', Icon: Folder },
    { name: 'Fiveable', url: 'https://fiveable.me', desc: 'AP study guides, live streams & cram sessions', Icon: Zap },
    { name: 'Headspace (Student)', url: 'https://www.headspace.com/studentplan', desc: 'Free meditation to manage exam stress', Icon: Wind },
  ];
  return (
    <div className="space-y-3">
      {links.map((l, i) => (
        <motion.a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
        className="flex items-center gap-3 bg-card border border-border rounded-2xl p-4 hover:shadow-md hover:border-primary/30 transition-all active:scale-98 group">
          <l.Icon className="w-6 h-6 flex-shrink-0 text-primary" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground text-sm">{l.name}</p>
            <p className="text-muted-foreground text-xs">{l.desc}</p>
          </div>
          <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
        </motion.a>
      ))}
    </div>
  );
}

function TonightTab() {
  const queryClient = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      if (!user) return null;
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user,
  });

  const [bedtime, setBedtime] = useState('22:00');
  const [remindOn, setRemindOn] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (profile?.bedtime) setBedtime(profile.bedtime);
    setRemindOn(
      profile?.notification_consent === true &&
        (profile?.notification_type === 'email' || profile?.notification_type === 'both')
    );
  }, [profile]);

  const save = useMutation({
    mutationFn: async () => {
      if (!profile) return;
      const patch = { bedtime };
      if (remindOn) {
        patch.notification_consent = true;
        patch.notification_type = 'email';
        patch.user_email = user.email;
        patch.user_timezone_offset = -new Date().getTimezoneOffset() / 60;
      }
      await base44.entities.UserProfile.update(profile.id, patch);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setSavedMsg(remindOn ? `Bedtime set — we'll email you around ${bedtime} 🌙` : 'Bedtime saved!');
      setTimeout(() => setSavedMsg(''), 4000);
    },
  });

  return (
    <div className="space-y-3">
      {savedMsg && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-primary text-primary-foreground rounded-2xl px-4 py-3 text-sm font-bold flex items-center gap-2">
          <Moon className="w-4 h-4" /> {savedMsg}
        </motion.div>
      )}

      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="font-bold text-foreground text-base mb-1">Bring your bedtime earlier tonight</p>
        <p className="text-muted-foreground text-xs mb-3">An all-nighter erases what you studied. Pick an earlier time and actually be in bed by it — your brain consolidates memory while you sleep.</p>
        <div className="flex items-center gap-2 mb-4">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wide">In bed by</label>
          <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)}
            className="border border-input bg-background rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary" />
        </div>
        <label className="flex items-center justify-between gap-2 mb-3 cursor-pointer">
          <span className="text-sm text-foreground/80">Email me a "time for bed" reminder at {bedtime || '—'}</span>
          <Switch checked={remindOn} onCheckedChange={setRemindOn} />
        </label>
        <Button onClick={() => save.mutate()} disabled={save.isPending || !profile} className="w-full rounded-xl font-bold">
          {save.isPending ? 'Saving…' : 'Save bedtime'}
        </Button>
        {remindOn && !profile?.user_email && (
          <p className="text-xs text-amber-600 mt-2">Add your email in Profile so the reminder can reach you.</p>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="font-black text-foreground text-base mb-2">Your game plan for tonight:</p>
        {[
          { time: 'Now → 9pm', task: 'Review key concepts only — no new material.' },
          { time: '9pm → 10pm', task: 'Light practice problems or flashcards.' },
          { time: '10pm', task: 'Close everything. Prep your bag, set your alarm.' },
          { time: '10:30pm', task: 'In bed. Phone in another room. You\'re done for the night.' },
        ].map((item, i) => (
          <div key={i} className="flex gap-3 items-start py-2 border-t border-border first:border-0">
            <span className="text-xs font-bold text-primary w-24 flex-shrink-0">{item.time}</span>
            <span className="text-sm text-foreground/80">{item.task}</span>
          </div>
        ))}
      </div>
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
        <p className="font-bold text-foreground text-sm mb-2 inline-flex items-center gap-1.5"><Moon className="w-4 h-4 text-primary" /> Sleep is your secret weapon:</p>
        <p className="text-muted-foreground text-xs">Your brain consolidates everything you studied while you sleep. An all-nighter erases much of what you learned. 7-8 hours tonight is part of studying.</p>
      </div>
    </div>
  );
}

function ProjectPlanTab() {
  const [steps, setSteps] = useState(() => {
    try { return JSON.parse(localStorage.getItem('project_steps') || '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');
  const { awardLeaves } = useAwardLeaves();

  const addStep = () => {
    if (!input.trim()) return;
    const updated = [...steps, { id: Date.now(), text: input.trim(), done: false }];
    setSteps(updated);
    localStorage.setItem('project_steps', JSON.stringify(updated));
    setInput('');
  };

  const toggleStep = (id) => {
    const step = steps.find(s => s.id === id);
    const updated = steps.map(s => s.id === id ? { ...s, done: !s.done } : s);
    setSteps(updated);
    localStorage.setItem('project_steps', JSON.stringify(updated));
    if (step && !step.done) {
      const leafKey = `school_project_leaf_${id}_${new Date().toDateString()}`;
      if (!localStorage.getItem(leafKey)) {
        localStorage.setItem(leafKey, '1');
        awardLeaves(2);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {[
          { Icon: Layers, tip: 'Break your project into the smallest possible pieces.' },
          { Icon: ArrowRight, tip: 'Start with the very first step — not the hardest one.' },
          { Icon: Timer, tip: 'Time-box: spend no more than 90 min on any one piece before a break.' },
          { Icon: Ban, tip: 'Avoid perfectionism on drafts. Done is better than perfect.' },
        ].map((t, i) => (
          <div key={i} className="bg-primary/5 border border-primary/10 rounded-xl px-4 py-3 flex gap-2 items-center">
            <t.Icon className="w-5 h-5 flex-shrink-0 text-primary" />
            <p className="text-foreground/80 text-xs font-medium">{t.tip}</p>
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="font-bold text-foreground text-sm mb-3 inline-flex items-center gap-1.5"><ClipboardList className="w-4 h-4 text-primary" /> My project steps</p>
        <div className="space-y-2 mb-3">
          {steps.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">Add your project steps below</p>}
          {steps.map(s => (
            <button key={s.id} onClick={() => toggleStep(s.id)}
              className="w-full flex items-center gap-2 text-left px-3 py-2 rounded-xl hover:bg-muted transition-colors">
              {s.done
                ? <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                : <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
              <span className={`text-sm ${s.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{s.text}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStep()}
            placeholder="Add a step..." className="flex-1 border border-input bg-background rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          <Button size="sm" onClick={addStep} className="rounded-xl">Add</Button>
        </div>
      </div>
    </div>
  );
}

function BreakChallengesTab({ onChallengeComplete }) {
  const month = new Date().getMonth();
  const base = getBreakChallenges();
  const [breakLength, setBreakLength] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('break_length') || '{}');
      return saved.month === month ? (saved.length || 0) : 0;
    } catch { return 0; }
  });
  const [daysInput, setDaysInput] = useState('');

  // Progress is tracked per break length, so changing the length starts fresh.
  const storageKey = `break_challenges_${month}_${breakLength}`;
  const rewardKey = `break_challenge_reward_${month}_${breakLength}`;
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  const [rewardClaimed, setRewardClaimed] = useState(() => {
    try { return JSON.parse(localStorage.getItem(rewardKey) || 'false') === true; } catch { return false; }
  });
  const [pendingConfirm, setPendingConfirm] = useState(null);

  // One challenge per day of the break. Cycles the seasonal set if the break
  // runs longer than the month's unique challenges.
  const challenges = breakLength > 0
    ? Array.from({ length: breakLength }, (_, i) => ({ ...base[i % base.length], id: `c${i + 1}` }))
    : [];
  const target = breakLength;
  const completed = done.length;
  const justCompleted = target > 0 && completed >= target;

  const startBreak = (n) => {
    const length = Math.max(1, Math.min(21, n));
    localStorage.setItem('break_length', JSON.stringify({ month, length }));
    setBreakLength(length);
    setDone([]);
    setRewardClaimed(false);
  };

  const handleTap = (id, label) => {
    if (done.includes(id)) {
      const updated = done.filter(d => d !== id);
      setDone(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } else {
      setPendingConfirm({ id, label });
    }
  };

  const confirmDone = (reflection) => {
    const { id } = pendingConfirm;
    setPendingConfirm(null);
    const wasComplete = done.length >= target;
    const updated = [...done, id];
    setDone(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    if (!wasComplete && updated.length >= target) {
      onChallengeComplete?.();
      if (!rewardClaimed) {
        setRewardClaimed(true);
        localStorage.setItem(rewardKey, JSON.stringify(true));
      }
    }
  };

  if (breakLength === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <Palmtree className="w-10 h-10 text-primary mx-auto mb-3" />
          <p className="font-black text-foreground text-lg mb-1">Break Challenge</p>
          <p className="text-muted-foreground text-xs mb-4">How long is your break? We'll build a challenge that fits — one fun thing to do each day.</p>
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {[3, 5, 7, 10, 14].map(n => (
              <button key={n} onClick={() => startBreak(n)}
                className="px-3 py-2 rounded-xl bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors">
                {n} days
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center justify-center">
            <input type="number" min="1" max="21" value={daysInput} onChange={e => setDaysInput(e.target.value)} placeholder="Custom"
              className="w-24 border border-input bg-background rounded-xl px-3 py-2 text-sm text-center focus:outline-none focus:border-primary" />
            <Button onClick={() => startBreak(parseInt(daysInput, 10) || 7)} className="rounded-xl">Start</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {pendingConfirm && (
          <ConfirmDoneDialog
            item={pendingConfirm.label}
            onConfirm={confirmDone}
            onCancel={() => setPendingConfirm(null)}
          />
        )}
      </AnimatePresence>
      <div className="space-y-4">
        <div className="bg-primary rounded-2xl p-4 text-primary-foreground">
          <div className="flex items-center justify-between mb-1">
            <p className="font-black text-lg">{breakLength}-Day Break Challenge</p>
            <span className={`text-sm font-bold px-3 py-1 rounded-full ${justCompleted ? 'bg-primary-foreground text-primary' : 'bg-primary-foreground/20 text-primary-foreground'}`}>
              {completed}/{target} ✓
            </span>
          </div>
          <p className="text-primary-foreground/80 text-xs">Complete all {target} to earn a seasonal reward</p>
          <button onClick={() => { localStorage.removeItem('break_length'); setBreakLength(0); }}
            className="mt-2 text-xs font-bold text-primary-foreground/70 hover:text-primary-foreground underline">
            Change break length
          </button>
          {justCompleted && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="mt-3 bg-primary-foreground/20 border border-primary-foreground/40 rounded-xl px-4 py-2 text-center font-bold text-sm">
              Challenge complete! Reward unlocked — check your Shop!
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {challenges.map((c, i) => {
            const isDone = done.includes(c.id);
            const label = c.text;
            return (
              <motion.button key={c.id} onClick={() => handleTap(c.id, label)} whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={`relative text-left rounded-2xl p-4 border-2 transition-all ${
                  isDone ? 'bg-primary/10 border-primary/40' : 'bg-card border-border shadow-sm hover:border-primary/30'
                }`}>
                {isDone && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <c.Icon className="w-6 h-6 block mb-2 text-primary" />
                <p className={`text-xs font-bold leading-snug ${isDone ? 'text-primary line-through' : 'text-foreground'}`}>{label}</p>
                {isDone && <p className="text-xs font-bold text-primary mt-2">✓ Done!</p>}
              </motion.button>
            );
          })}
        </div>
      </div>
    </>
  );
}

const HABITS_STORAGE_KEY = 'school_habits_done';

function HabitsTab() {
  const today = new Date().toDateString();
  const habits = [
    { id: 'water', Icon: Droplet, title: 'Drink water first thing', desc: 'Before your phone, before coffee — just water.' },
    { id: 'no_phone', Icon: Sun, title: 'No phone for 30 mins after waking', desc: 'Start your day with your thoughts, not other people\'s.' },
    { id: 'journal', Icon: BookOpen, title: 'Daily journaling', desc: 'Even 3 sentences. Get your mind out of your head.' },
    { id: 'move', Icon: Footprints, title: 'Move for 20 mins', desc: 'A walk counts. This isn\'t about fitness — it\'s about your brain.' },
    { id: 'bedtime', Icon: Moon, title: 'Set a bedtime alarm', desc: 'Not a wake alarm. An alarm that says "start winding down now."' },
    { id: 'phone_free_meals', Icon: Smartphone, title: 'Phone-free meals', desc: 'Eat without scrolling at least once a day.' },
  ];

  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HABITS_STORAGE_KEY) || '{}');
      return saved.date === today ? (saved.ids || []) : [];
    } catch { return []; }
  });
  const { awardLeaves } = useAwardLeaves();

  const allDone = done.length === habits.length;

  const toggle = (id) => {
    const wasComplete = done.length === habits.length;
    let updated;
    if (done.includes(id)) {
      updated = done.filter(d => d !== id);
    } else {
      updated = [...done, id];
      // Celebrate when a habit is newly checked — little confetti pop
      confetti({ particleCount: 36, spread: 45, startVelocity: 28, origin: { y: 0.7 }, colors: ['#a78bfa', '#34d399', '#fbbf24'] });
      const leafKey = `school_habit_leaf_${id}_${today}`;
      if (!localStorage.getItem(leafKey)) {
        localStorage.setItem(leafKey, '1');
        awardLeaves(3);
      }
    }
    setDone(updated);
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify({ date: today, ids: updated }));
    // Big celebration when ALL habits get completed for the day
    if (!wasComplete && updated.length === habits.length) {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.4 }, colors: ['#a78bfa', '#34d399', '#fbbf24', '#f472b6', '#60a5fa'] });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-2xl px-4 py-3 flex items-center gap-3">
        <Leaf className="w-5 h-5 text-primary flex-shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-bold text-primary/80">{allDone ? 'All habits done today — amazing! 🎉' : 'Tap a habit to check it off for today'}</p>
          <div className="mt-1.5 h-1.5 bg-primary/10 rounded-full overflow-hidden">
            <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(done.length / habits.length) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        <span className="text-sm font-black text-primary">{done.length}/{habits.length}</span>
      </div>

      <div className="space-y-3">
        {habits.map((h, i) => {
          const isDone = done.includes(h.id);
          return (
            <motion.button
              key={h.id}
              onClick={() => toggle(h.id)}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className={`w-full text-left rounded-2xl p-4 flex gap-3 items-center border-2 transition-all ${
                isDone ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border shadow-sm hover:border-primary/30'
              }`}
            >
              {isDone
                ? <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-primary" />
                : <Circle className="w-6 h-6 flex-shrink-0 text-muted-foreground/60" />}
              <div className="flex-1">
                <p className={`font-bold text-sm ${isDone ? 'text-primary' : 'text-foreground'}`}>{h.title}</p>
                <p className="text-muted-foreground text-xs mt-0.5">{h.desc}</p>
              </div>
              {!isDone && <h.Icon className="w-5 h-5 flex-shrink-0 text-primary/40" />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ─── PRE-SHOW (game / audition) ───────────────────────────────────────────────
const PRESHOW_PREP = {
  game: [
    { Icon: Layers, text: `Pack everything now: uniform, water bottle, mouthguard, socks, and any gear.` },
    { Icon: Droplet, text: `Hydrate all day — sip water regularly so you're not sluggish at game time.` },
    { Icon: Pencil, text: `Write 2–3 things to focus on, like "talk on defense" or "first to the ball".` },
    { Icon: Brain, text: `Visualize your first play going well. Picture it in detail, twice.` },
    { Icon: Moon, text: `In bed by 10:30. Phone in another room. Rest powers your reaction time.` },
  ],
  audition: [
    { Icon: Layers, text: `Lay out your outfit, printed music or sides, and any props tonight.` },
    { Icon: Pencil, text: `Pack a backup copy of your music and a sharpened pencil.` },
    { Icon: Droplet, text: `Hydrate and skip dairy and caffeine tonight — keeps your voice clear.` },
    { Icon: Brain, text: `Run your piece once slowly and relaxed, then stop. Over-practicing feeds nerves.` },
    { Icon: Moon, text: `In bed by 10:30. A rested face and voice perform better than last-minute reps.` },
  ],
};

const PRESHOW_CALM = {
  game: [
    { Icon: Wind, text: `Box breathing: in 4s, hold 4s, out 4s, hold 4s. Repeat 4 times.` },
    { Icon: Footprints, text: `Shake out your arms and legs for 20 seconds — literally shake the nerves off.` },
    { Icon: Zap, text: `Power pose for 2 minutes: hands on hips, chest out, chin up. It lowers stress.` },
    { Icon: Music, text: `Play one song that makes you feel unstoppable. Let it sink in.` },
    { Icon: Heart, text: `Say it out loud: "I trained for this. I belong here. Let's go."` },
  ],
  audition: [
    { Icon: Wind, text: `4-7-8 breathing: in 4s, hold 7s, out 8s. Do it 3 times to drop your heart rate.` },
    { Icon: Star, text: `Hum gently or do soft lip trills to warm up — wake your face and voice.` },
    { Icon: Droplet, text: `Roll your shoulders back, drop your jaw, unclench. Tension changes how you sound.` },
    { Icon: Hand, text: `Shake out your hands hard for 15 seconds. Nerves live in your fingers.` },
    { Icon: Heart, text: `Remind yourself: "They want me to succeed. I prepared. I'm ready to share."` },
  ],
};

// Calming tool sets for the "Calm Down" tab — real coping-tool IDs so the
// interactive CopingToolRunner animations launch when tapped.
const GAME_CALM_TOOLS = [
  { id: 'box-breathing', Icon: Wind, title: 'Box Breathing', description: 'In 4s → hold 4s → out 4s → hold 4s. Steady your heart rate fast.',
    instructions: ['Breathe in for 4 counts', 'Hold for 4 counts', 'Breathe out for 4 counts', 'Hold for 4 counts', 'Repeat 4 times'] },
  { id: '5-4-3-2-1-grounding', Icon: Hand, title: '5-4-3-2-1 Grounding', description: 'Anchor into the moment before you step on the field.',
    instructions: ['Name 5 things you see', 'Name 4 you can touch', 'Name 3 you hear', 'Name 2 you smell', 'Name 1 you taste'] },
  { id: 'movement-boost', Icon: Footprints, title: 'Shake It Out', description: 'Shake out arms and legs for 20 seconds — literally shake the nerves off.',
    instructions: ['Shake out your arms', 'Shake out your legs', 'Keep going for 20 seconds', 'Notice the tension leaving'] },
  { id: 'positive-affirmations', Icon: Heart, title: 'Power Affirmation', description: 'Say it out loud: "I trained for this. I belong here. Let\'s go."',
    instructions: ['Stand tall', 'Say your affirmation out loud', 'Repeat it 3 times', 'Feel it settle in'] },
];

const AUDITION_CALM_TOOLS = [
  { id: '4-7-8-breathing', Icon: Wind, title: '4-7-8 Breathing', description: 'In 4s, hold 7s, out 8s. Drops your heart rate in 3 rounds.',
    instructions: ['Breathe in for 4 seconds', 'Hold for 7 seconds', 'Breathe out for 8 seconds', 'Repeat 3 times'] },
  { id: 'movement-boost', Icon: Hand, title: 'Shake Your Hands', description: 'Shake out your hands hard for 15 seconds. Nerves live in your fingers.',
    instructions: ['Shake out your hands hard', 'Keep going 15 seconds', 'Roll your shoulders back', 'Drop your jaw and unclench'] },
  { id: '5-4-3-2-1-grounding', Icon: Star, title: 'Center Yourself', description: 'Anchor into the room before you perform.',
    instructions: ['Name 5 things you see', 'Name 4 you can touch', 'Name 3 you hear', 'Name 2 you smell', 'Name 1 you taste'] },
  { id: 'positive-affirmations', Icon: Heart, title: 'Pre-Show Affirmation', description: '"They want me to succeed. I prepared. I\'m ready to share."',
    instructions: ['Stand tall', 'Say your affirmation out loud', 'Repeat 3 times', 'Breathe and step in'] },
];

function PrepTab({ kind }) {
  const isGame = kind === 'game';
  const items = PRESHOW_PREP[isGame ? 'game' : 'audition'];
  const title = isGame ? 'Your night-before-game checklist' : 'Your night-before-audition checklist';
  const STORAGE_KEY = isGame ? 'preshow_prep_game' : 'preshow_prep_audition';
  const today = new Date().toDateString();
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.date === today ? (saved.ids || []) : [];
    } catch { return []; }
  });

  const toggle = (key) => {
    const has = done.includes(key);
    const updated = has ? done.filter(k => k !== key) : [...done, key];
    setDone(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, ids: updated }));
    if (!has) confetti({ particleCount: 30, spread: 40, startVelocity: 25, origin: { y: 0.8 }, colors: ['#a78bfa', '#34d399', '#fbbf24'] });
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-center gap-3">
        {isGame ? <Trophy className="w-6 h-6 text-primary flex-shrink-0" /> : <Drama className="w-6 h-6 text-primary flex-shrink-0" />}
        <div className="flex-1">
          <p className="font-bold text-primary text-sm">{title}</p>
          <p className="text-primary/60 text-xs mt-0.5">Tap each one as you get it ready — {done.length}/{items.length} done</p>
        </div>
      </div>
      <div className="h-1.5 bg-primary/10 rounded-full overflow-hidden">
        <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(done.length / items.length) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>
      {items.map((it, i) => {
        const isDone = done.includes(i);
        return (
          <motion.button key={i} onClick={() => toggle(i)} whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`w-full text-left bg-card border-2 rounded-2xl p-4 flex gap-3 items-center transition-all ${
              isDone ? 'border-primary/40 bg-primary/10' : 'border-border shadow-sm hover:border-primary/30'
            }`}>
            {isDone
              ? <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-primary" />
              : <Circle className="w-6 h-6 flex-shrink-0 text-muted-foreground/50" />}
            <div className="flex-1 flex gap-3 items-start">
              <it.Icon className="w-6 h-6 flex-shrink-0 text-primary mt-0.5" />
              <p className={`text-sm font-medium leading-snug ${isDone ? 'line-through text-muted-foreground' : 'text-foreground/80'}`}>{it.text}</p>
            </div>
          </motion.button>
        );
      })}
      <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4">
        <p className="text-xs text-muted-foreground">
          {isGame
            ? `Nerves mean you care. Channel them — they're energy you can use on the field.`
            : `Nerves mean you care. Channel them — they give your performance energy and presence.`}
        </p>
      </div>
    </div>
  );
}

function CalmTab({ kind }) {
  const tools = (kind === 'game' ? GAME_CALM_TOOLS : AUDITION_CALM_TOOLS);
  const STORAGE_KEY = `preshow_calm_done_${kind === 'game' ? 'game' : 'audition'}`;
  const today = new Date().toDateString();
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.date === today ? (saved.ids || []) : [];
    } catch { return []; }
  });
  const [activeTool, setActiveTool] = useState(null);
  const { awardLeaves } = useAwardLeaves();

  const markDone = (id) => {
    if (done.includes(id)) return;
    const updated = [...done, id];
    setDone(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, ids: updated }));
    const leafKey = `preshow_calm_leaf_${kind}_${id}_${today}`;
    if (!localStorage.getItem(leafKey)) {
      localStorage.setItem(leafKey, '1');
      awardLeaves(5);
    }
  };

  return (
    <>
      <CopingToolRunner
        tool={activeTool}
        onClose={() => setActiveTool(null)}
        onComplete={() => activeTool && markDone(activeTool.id)}
      />
      <div className="space-y-4">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl px-4 py-3 flex items-center gap-3">
          <Wind className="w-5 h-5 text-primary flex-shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-bold text-primary/80">Tap a tool to run it live — calm your nerves with the same animations as the Coping page</p>
            <div className="mt-1.5 h-1.5 bg-primary/10 rounded-full overflow-hidden">
              <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(done.length / tools.length) * 100}%` }} transition={{ duration: 0.4 }} />
            </div>
          </div>
          <span className="text-sm font-black text-primary">{done.length}/{tools.length}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {tools.map((t, i) => {
            const isDone = done.includes(t.id);
            return (
              <motion.button key={t.id} onClick={() => setActiveTool(t)} whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`relative text-left rounded-2xl p-4 border-2 transition-all ${
                  isDone ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border shadow-sm hover:border-primary/30'
                }`}>
                {isDone && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div className="flex items-center gap-1 mb-2">
                  <t.Icon className="w-6 h-6 text-primary" />
                  <span className="text-[10px] font-bold text-primary/60 ml-auto inline-flex items-center gap-0.5">▶ Run</span>
                </div>
                <p className={`font-bold text-xs mb-1 ${isDone ? 'text-primary' : 'text-foreground'}`}>{t.title}</p>
                <p className="text-xs leading-snug text-muted-foreground">{t.description}</p>
                {isDone && <p className="text-xs font-bold text-primary mt-2">✓ Done · +5</p>}
              </motion.button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

const MODE_META = {
  finals: { label: 'Finals Week', Icon: FileText, color: 'from-rose-500 to-pink-600' },
  ap_season: { label: 'AP Season', Icon: GraduationCap, color: 'from-violet-500 to-purple-600' },
  test_tomorrow: { label: 'Test Tomorrow', Icon: AlertTriangle, color: 'from-sky-500 to-blue-600' },
  project_week: { label: 'Big Project', Icon: ClipboardList, color: 'from-amber-500 to-orange-500' },
  on_break: { label: 'On Break', Icon: Palmtree, color: 'from-teal-500 to-emerald-500' },
  game_tomorrow: { label: 'Big Game Tomorrow', Icon: Trophy, color: 'from-orange-500 to-red-500' },
  audition_tomorrow: { label: 'Audition Tomorrow', Icon: Drama, color: 'from-fuchsia-500 to-pink-600' },
  normal: { label: 'Regular Week', Icon: Sun, color: 'from-emerald-500 to-teal-500' },
};

// Seasonal reward based on current month
function getBreakReward() {
  const month = new Date().getMonth();
  // Each seasonal break challenge unlocks its OWN exclusive biome + starter
  // avatar (not one of the purchasable ones). The badge stays seasonal.
  if (month === 11 || month === 0) return { Icon: Snowflake, avatar: 'snowfall__Snowflake', badge: 'winter_warrior', label: 'Winter Warrior', biome: 'snowfall' };
  if (month === 9 || month === 10) return { Icon: Leaf, avatar: 'harvest__Leaf', badge: 'fall_explorer', label: 'Fall Explorer', biome: 'harvest' };
  if (month >= 5 && month <= 7) return { Icon: Palmtree, avatar: 'lagoon__Waves', badge: 'break_champion', label: 'Break Champion', biome: 'lagoon' };
  return { Icon: Flower, avatar: 'lilyfield__Flower', badge: 'spring_bloomer', label: 'Spring Bloomer', biome: 'lilyfield' };
}
const BREAK_REWARD = getBreakReward();

export default function SchoolModeHub() {
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
  }, [queryClient]);
  const { isPulling, pullDistance, threshold } = usePullToRefresh(handleRefresh);

  const [mode, setMode] = useState(() => getActiveSchoolWeek()?.id || null);
  const [modePicker, setModePicker] = useState(false);
  const [rewardToast, setRewardToast] = useState(false);

  const tabs = TABS[mode] || TABS.normal;
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const meta = MODE_META[mode] || MODE_META.normal;

  // The stored week can change from outside this page — a planned test, game or
  // break coming round switches it on its own — so the hub follows it instead
  // of holding a copy that goes stale.
  useEffect(() => subscribeToSchoolWeek((week) => setMode(week?.id || null)), []);

  const switchMode = (newMode) => {
    setMode(newMode);
    setActiveSchoolWeek(newMode);
    setModePicker(false);
    setActiveTab((TABS[newMode] || TABS.normal)[0]);
  };

  useEffect(() => {
    setActiveTab((TABS[mode] || TABS.normal)[0]);
  }, [mode]);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
    enabled: !!user
  });

  const claimReward = useMutation({
    mutationFn: async () => {
      if (!profile) return { firstTime: false };
      // The seasonal badge only ever comes from finishing a break challenge
      // (it's not buyable in the shop), so already having it means this is a
      // repeat completion — still ensure the biome/avatar are unlocked, but
      // don't re-award the 50 leaves or the celebration.
      const firstTime = !(profile.unlocked_badges || []).includes(BREAK_REWARD.badge);
      const unlocked_avatars = [...(profile.unlocked_avatars || ['🌱'])];
      if (!unlocked_avatars.includes(BREAK_REWARD.avatar)) unlocked_avatars.push(BREAK_REWARD.avatar);
      const unlocked_badges = [...(profile.unlocked_badges || [])];
      if (!unlocked_badges.includes(BREAK_REWARD.badge)) unlocked_badges.push(BREAK_REWARD.badge);
      const unlocked_themes = [...(profile.unlocked_themes || ['default'])];
      if (BREAK_REWARD.biome && !unlocked_themes.includes(BREAK_REWARD.biome)) unlocked_themes.push(BREAK_REWARD.biome);
      const updates = { unlocked_avatars, unlocked_badges, unlocked_themes };
      if (firstTime) updates.balances = addBiomeCurrency(profile, 50).balances;
      await base44.entities.UserProfile.update(profile.id, updates);
      return { firstTime };
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      if (res?.firstTime) {
        setRewardToast(true);
        confetti({ particleCount: 140, spread: 70, origin: { y: 0.4 }, colors: ['#fbbf24', '#34d399', '#a78bfa', '#f472b6', '#60a5fa'] });
        setTimeout(() => setRewardToast(false), 4000);
      }
    }
  });

  const handleChallengeComplete = () => {
    if (profile) claimReward.mutate();
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'encourage': return <EncouragementTab />;
      case 'productivity': return <ProductivityTab context={mode} />;
      case 'destress': return <DeStressTab />;
      case 'study': return <StudyTipsTab />;
      case 'resources': return <ResourcesTab />;
      case 'tonight': return <TonightTab />;
      case 'plan': return <ProjectPlanTab />;
      case 'challenges': return <BreakChallengesTab onChallengeComplete={handleChallengeComplete} />;
      case 'habits': return <HabitsTab />;
      case 'holidays': return <SchoolHolidayPlanner />;
      case 'prep': return <PrepTab kind={mode === 'game_tomorrow' ? 'game' : 'audition'} />;
      case 'calm': return <CalmTab kind={mode === 'game_tomorrow' ? 'game' : 'audition'} />;
      default: return null;
    }
  };

  if (!mode) {
    return (
      <div className="min-h-screen pb-28 max-w-md mx-auto px-6 flex flex-col items-center justify-center" style={{ minHeight: '68vh' }}>
        <div className="text-center mb-6">
          <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg">
            <BookOpen className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-black text-foreground mb-1">School Mode</h1>
          <p className="text-sm text-muted-foreground">Pick what kind of week it is to get the right tools.</p>
        </div>
        <Button onClick={() => setModePicker(o => !o)} size="lg" className="rounded-full font-bold px-8 mb-5">
          Enter School Mode
        </Button>
        <AnimatePresence>
          {modePicker ? (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="w-full grid grid-cols-2 gap-2">
              {MODES.map(m => (
                <button key={m.id} onClick={() => switchMode(m.id)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted text-foreground text-sm font-bold text-left hover:bg-muted/80 transition-all">
                  <m.icon className="w-4 h-4 text-primary" /><span>{m.label}</span>
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <PullToRefreshIndicator isPulling={isPulling} pullDistance={pullDistance} threshold={threshold} />
      {/* Reward toast */}
      <AnimatePresence>
        {rewardToast && (
          <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-primary text-primary-foreground rounded-full px-5 py-3 shadow-xl font-bold text-sm flex items-center gap-2">
            <Trophy className="w-4 h-4" /> <BREAK_REWARD.Icon className="w-4 h-4" /> {BREAK_REWARD.label}: Badge, Avatar & {getBiome(BREAK_REWARD.biome).biomeName} biome unlocked! +50
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-2xl mx-auto px-4 pt-6">
      {/* Header with mode switcher */}
      <div className="rounded-3xl bg-primary p-5 shadow-sm">
        <p className="text-primary-foreground/70 text-xs font-semibold uppercase tracking-widest mb-1">School Mode</p>
        <button onClick={() => setModePicker(o => !o)} className="flex items-center gap-2 group">
          <h1 className="text-primary-foreground font-black text-2xl inline-flex items-center gap-2"><meta.Icon className="w-6 h-6" /> {meta.label}</h1>
          <ChevronDown className={`w-5 h-5 text-primary-foreground/70 mt-1 transition-transform ${modePicker ? 'rotate-180' : ''}`} />
        </button>
        <p className="text-primary-foreground/60 text-xs mt-1">Tap to change mode</p>

        <AnimatePresence>
          {modePicker && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }} className="mt-3">
              <div className="grid grid-cols-2 gap-2">
                {MODES.map(m => (
                  <button key={m.id} onClick={() => switchMode(m.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/20 text-white text-sm font-bold text-left hover:bg-white/30 transition-all ${mode === m.id ? 'ring-2 ring-white/60' : ''}`}>
                    <m.icon className="w-4 h-4" /><span>{m.label}</span>
                    {mode === m.id && <span className="ml-auto">✓</span>}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tabs */}
      <div className="sticky top-12 z-20 -mx-4 px-4 py-2.5 mt-4 bg-background/95 backdrop-blur border-y border-primary/10">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === tab ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}>
              {(() => { const I = TAB_ICONS[tab] || Sparkles; return (<span className="inline-flex items-center gap-1"><I className="w-3 h-3" />{TAB_LABELS[tab]}</span>); })()}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="pt-5">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}