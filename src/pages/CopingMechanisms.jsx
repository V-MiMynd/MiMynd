import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Star, Phone, MessageSquare, AlertCircle, Bookmark, BookmarkCheck, X } from 'lucide-react';
import WritingPromptTool from '@/components/WritingPromptTool';
import WorryDump from '@/components/WorryDump';
import { base44 } from '@/api/base44Client';
import { getBiomeBalance, addBiomeCurrency, CurrencyIcon } from '@/lib/biomeCurrency';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CopingAnimation from '@/components/CopingAnimation';
import { triggerLeafReward } from '@/components/LeafRewardToast';
import WinEmoji from '@/components/WinEmoji';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import PullToRefreshIndicator from '@/components/PullToRefreshIndicator';
import { lockSwipe } from '@/lib/swipeLock';

const copingTools = [
{ id: '4-7-8-breathing', title: "4-7-8 Breathing", category: "Quick Relief", description: "Calm your nervous system in under 2 minutes", instructions: ["Breathe in through your nose for 4 counts", "Hold your breath for 7 counts", "Breathe out through your mouth for 8 counts", "Repeat 4 times"], evidence: "Reduces cortisol by 23% and calms anxiety within minutes", url: "https://health.clevelandclinic.org/4-7-8-breathing", source: "Cleveland Clinic", color: "from-sky-300 to-blue-400", burnoutTrigger: "high" },
{ id: 'box-breathing', title: "Box Breathing", category: "Quick Relief", description: "Military technique for instant calm", instructions: ["Breathe in for 4 counts", "Hold for 4 counts", "Breathe out for 4 counts", "Hold for 4 counts", "Repeat 4 times"], evidence: "Used by Navy SEALs to stay calm under pressure", url: "https://health.clevelandclinic.org/box-breathing-benefits", source: "Cleveland Clinic", color: "from-blue-300 to-indigo-400", burnoutTrigger: "high" },
{ id: 'bhf-breathing', title: "Deep Belly Breathing", category: "Quick Relief", description: "Activate your body's natural relaxation response", instructions: ["Place one hand on your chest, one on your belly", "Breathe in deeply through your nose for 4 counts", "Feel your belly rise (not your chest)", "Breathe out slowly through your mouth for 6 counts"], evidence: "Slows heart rate and lowers blood pressure within minutes", url: "https://www.bhf.org.uk/informationsupport/heart-matters-magazine/wellbeing/breathing-exercises", source: "British Heart Foundation", color: "from-teal-300 to-cyan-400", burnoutTrigger: "moderate" },
{ id: 'tipp-skills', title: "TIPP Skills (Temperature Reset)", category: "Physical", description: "Use cold to interrupt intense emotions", instructions: ["Hold an ice cube or splash cold water on your face", "Or take a cold shower", "The shock resets your nervous system", "Effective for panic attacks and overwhelming emotions"], evidence: "Activates dive reflex, instantly calms nervous system", url: "https://in.nau.edu/wp-content/uploads/sites/202/TIP-Skills.pdf", source: "Northern Arizona University", color: "from-cyan-300 to-blue-400", burnoutTrigger: "high" },
{ id: 'tipp-dbt', title: "DBT TIPP Technique", category: "Physical", description: "Distress tolerance skill for crisis moments", instructions: ["Temperature: Use cold water", "Intense exercise: Do jumping jacks", "Paced breathing: Breathe slowly", "Paired muscle relaxation: Tense and release"], evidence: "Evidence-based DBT technique for emotional regulation", url: "https://dialecticalbehaviortherapy.com/distress-tolerance/tipp/", source: "DBT Tools", color: "from-rose-300 to-pink-400", burnoutTrigger: "high" },
{ id: 'name-it-tame-it', title: "Name It to Tame It", category: "Mindset", description: "Label your emotions to reduce their intensity", instructions: ["Notice what you're feeling", "Name the emotion specifically (not just 'bad')", "Say it out loud or write it down", "Notice the feeling lose some power"], evidence: "Labeling emotions reduces amygdala activation by 50%", url: "https://brownmedpedsresidency.org/self-care-name-it-to-tame-it/", source: "Brown Medicine Pediatrics", color: "from-purple-300 to-violet-400", burnoutTrigger: "moderate" },
{ id: 'movement-boost', title: "Movement Medicine", category: "Physical", description: "Move your body to shift your mood", instructions: ["Do 10 jumping jacks or dance to one song", "Go for a 5-minute walk", "Stretch for 2 minutes", "Any movement counts"], evidence: "Even 5 minutes of movement reduces anxiety", url: "https://www.mentalhealth.org.uk/explore-mental-health/movement/boost-your-mental-health-moving-more", source: "Mental Health Foundation", color: "from-green-300 to-emerald-400", burnoutTrigger: "low" },
{ id: 'safe-place-imagery', title: "Safe Place Visualization", category: "Mindset", description: "Create a mental refuge", instructions: ["Close your eyes and imagine a safe, peaceful place", "Engage all senses: what do you see, hear, smell?", "Stay there for 5 minutes", "Return to this place whenever you need calm"], evidence: "Guided imagery reduces anxiety and improves sleep", url: "https://www.dorsetpain.org.uk/Docs/Safe%20Place%20Guided%20Imagery.pdf", source: "Dorset Pain Management", color: "from-violet-300 to-purple-400", burnoutTrigger: "moderate" },
{ id: 'self-compassion-break', title: "Self-Compassion Break", category: "Mindset", description: "Treat yourself like you'd treat a good friend", instructions: ["Acknowledge: 'This is really hard right now'", "Remind yourself: 'I'm not alone in struggling'", "Place hand on heart and say: 'I may be kind to myself'", "Continue: 'I may give myself the compassion I need.'", "Breathe slowly and let it sink in"], evidence: "Self-compassion reduces depression and increases resilience", url: "https://self-compassion.org/self-compassion-practices/", source: "Center for Mindful Self-Compassion", color: "from-pink-300 to-rose-400", burnoutTrigger: "moderate" },
{ id: 'micro-connections', title: "Three Micro-Connections Challenge", category: "Social", description: "Small social interactions add up", instructions: ["Make eye contact and smile at 3 people today", "Send a quick 'thinking of you' text", "Chat with a cashier or barista", "Small connections combat loneliness"], evidence: "Brief social interactions boost mood and reduce isolation", url: "https://chadd.org/adhd-news/adhd-news-adults/attention-join-the-three-micro-connections-a-day-challenge/", source: "CHADD", color: "from-teal-300 to-cyan-400", burnoutTrigger: "low" },
{ id: 'worst-best-likely', title: "Worst-Best-Most Likely", category: "Mindset", description: "Reality-check your anxious thoughts", instructions: ["Identify what you're worried about", "Ask: What's the worst that could happen?", "Ask: What's the best that could happen?", "Ask: What's MOST LIKELY to happen?"], evidence: "Cognitive restructuring reduces catastrophic thinking", url: "https://midlandareawellbeing.org/lifehacks/life-hack-worst-best-most-likely/", source: "Midland Area Wellbeing", color: "from-yellow-300 to-amber-400", burnoutTrigger: "moderate" },
{ id: 'progressive-relaxation', title: "Progressive Muscle Relaxation", category: "Physical", description: "Release tension by tensing and relaxing muscle groups", instructions: ["Start with your toes - tense for 5 seconds", "Release and notice the relaxation", "Move up through each muscle group", "End with your face and jaw"], evidence: "Reduces physical anxiety symptoms by 45%", url: "https://www.chop.edu/health-resources/tools-help-stress-progressive-muscle-relaxation", source: "Children's Hospital of Philadelphia", color: "from-emerald-300 to-teal-400", burnoutTrigger: "moderate" },
{ id: '5-4-3-2-1-grounding', title: "5-4-3-2-1 Grounding", category: "Quick Relief", description: "Anchor yourself in the present moment", instructions: ["Name 5 things you can see", "Name 4 things you can touch", "Name 3 things you can hear", "Name 2 things you can smell", "Name 1 thing you can taste"], evidence: "Stops panic attacks within 2-3 minutes", url: "https://www.urmc.rochester.edu/behavioral-health-partners/bhp-blog/april-2018/5-4-3-2-1-coping-technique-for-anxiety", source: "University of Rochester Medical Center", color: "from-violet-300 to-purple-400", burnoutTrigger: "high" },
{ id: 'cognitive-reframing', title: "Cognitive Reframing", category: "Mindset", description: "Challenge and change negative thoughts", instructions: ["Write down the negative thought", "Ask: What's the evidence for/against it?", "Consider other explanations", "Replace with a balanced thought"], evidence: "Reduces depression by 50% and anxiety by 40%", url: "https://positivepsychology.com/cbt-cognitive-restructuring-cognitive-distortions/", source: "Positive Psychology", color: "from-amber-300 to-orange-400", burnoutTrigger: "moderate" },
{ id: 'sleep-hygiene', title: "Sleep Hygiene", category: "Daily Habits", description: "Improve sleep quality to reduce stress", instructions: ["Same sleep/wake time every day", "No screens 1 hour before bed", "Keep bedroom cool (65-68°F)", "No caffeine after 2pm"], evidence: "Improves sleep quality by 35%, reduces next-day anxiety by 28%", url: "https://www.ucsfhealth.org/education/tips-for-a-better-nights-sleep", source: "UCSF Health", color: "from-indigo-300 to-purple-400", burnoutTrigger: "moderate" },
{ id: 'behavioral-activation', title: "Behavioral Activation", category: "Daily Habits", description: "Do activities you enjoy, even when you don't feel like it", instructions: ["List 5 things you used to enjoy", "Pick one small thing for tomorrow", "Do it even if motivation is low", "Notice how you feel after"], evidence: "As effective as antidepressants for mild-moderate depression", url: "https://www.psychologytools.com/self-help/behavioral-activation", source: "Psychology Tools", color: "from-rose-300 to-pink-400", burnoutTrigger: "low" },
{ id: 'journaling', title: "Journaling for Mental Health", category: "Mindset", description: "Process emotions and reduce anxiety through writing", instructions: ["Write for 10-15 minutes daily", "Focus on your feelings, not just events", "Don't worry about grammar or spelling", "Review patterns over time"], evidence: "Cuts down negative thoughts and manages uncertainty", url: "https://www.nami.org/blog/how-to-use-journaling-as-a-coping-tool/", source: "NAMI", color: "from-purple-300 to-pink-400", burnoutTrigger: "moderate" },
// From Cleveland Clinic article
{ id: 'meditation-mindfulness', title: "5-Minute Meditation", category: "Mindset", description: "Quiet your mind and reduce stress in minutes", instructions: ["Find a quiet spot and sit comfortably", "Close your eyes and focus on your breath", "When thoughts arise, gently return to your breathing", "Continue for 5–10 minutes"], evidence: "Regular meditation reduces anxiety and improves emotional regulation", url: "https://health.clevelandclinic.org/how-to-meditate-and-top-benefits", source: "Cleveland Clinic", color: "from-sky-300 to-indigo-400", burnoutTrigger: "moderate" },
{ id: 'get-outside', title: "Get Outside – Nature Reset", category: "Physical", description: "Nature lowers stress hormones fast", instructions: ["Step outside for at least 10 minutes", "Walk, sit, or garden in a green space", "Leave your phone in your pocket", "Notice colours, sounds, and smells around you"], evidence: "Nature exposure lowers cortisol and improves mood within minutes", url: "https://health.clevelandclinic.org/benefits-of-gardening", source: "Cleveland Clinic", color: "from-green-300 to-teal-400", burnoutTrigger: "low" },
{ id: 'gratitude-journaling', title: "Gratitude Journaling", category: "Mindset", description: "Shift your focus to what's going right", instructions: ["Write down 3 things you're grateful for today", "Be specific – not just 'family', say why", "Notice how your mood shifts", "Do this daily for best results"], evidence: "Daily gratitude practice reduces depression by 35% over 8 weeks", url: "https://health.clevelandclinic.org/tips-for-keeping-a-gratitude-journal", source: "Cleveland Clinic", color: "from-amber-300 to-yellow-400", burnoutTrigger: "low" },
{ id: 'positive-affirmations', title: "Positive Affirmations", category: "Mindset", description: "Rewire negative self-talk with intentional statements", instructions: ["Choose an affirmation that feels true (or close)", "Say it out loud in front of a mirror", "Repeat 3–5 times, slowly", "Use: 'I am capable', 'I am enough', 'I can handle this'"], evidence: "Positive self-talk activates reward centres and builds resilience", url: "https://health.clevelandclinic.org/do-positive-affirmations-work", source: "Cleveland Clinic", color: "from-pink-300 to-rose-400", burnoutTrigger: "moderate" },
{ id: 'aromatherapy', title: "Aromatherapy Calm", category: "Daily Habits", description: "Use scent to trigger the relaxation response", instructions: ["Use lavender, chamomile, or citrus essential oil", "Apply a drop to your wrists or diffuse in your room", "Breathe in slowly 5 times", "Use before bed or during stressful moments"], evidence: "Lavender and sweet orange reduce anxiety symptoms measurably", url: "https://health.clevelandclinic.org/stressed-out-aromatherapy-can-help-you-to-feel-calmer", source: "Cleveland Clinic", color: "from-violet-300 to-indigo-400", burnoutTrigger: "moderate" },
{ id: 'volunteering-mood', title: "Help Someone Today", category: "Social", description: "Giving back is one of the most powerful mood boosters", instructions: ["Do one small act of kindness today", "Check on a friend or classmate", "Volunteer locally even for 1 hour", "Notice the 'helper's high' you feel"], evidence: "Volunteering boosts happiness as effectively as therapy for mild depression", url: "https://health.clevelandclinic.org/why-giving-is-good-for-your-health", source: "Cleveland Clinic", color: "from-teal-300 to-green-400", burnoutTrigger: "low" },
{ id: 'peer-listening', title: "Be a Good Listener", category: "Social", description: "Deepen connections by truly listening to someone", instructions: ["Ask a friend how they're really doing", "Put your phone away and make eye contact", "Don't try to fix — just listen and validate", "Say: 'That sounds really hard. I'm here for you'"], evidence: "Active listening strengthens relationships and boosts your own mood too", url: "https://www.mindtools.com/az4wxv7/active-listening", source: "Mind Tools", color: "from-blue-300 to-indigo-400", burnoutTrigger: "low" },
{ id: 'ask-for-help', title: "Ask For Help (Yes, Really)", category: "Social", description: "Reaching out is a strength, not a weakness", instructions: ["Identify one person you trust", "Be specific about what you need: 'Can we talk for 10 minutes?'", "Share what you're going through honestly", "Accept support gracefully — you deserve it"], evidence: "Seeking social support reduces stress hormones and increases feelings of safety", url: "https://www.apa.org/topics/social-support", source: "American Psychological Association", color: "from-rose-300 to-pink-400", burnoutTrigger: "high" },
{ id: 'express-appreciation', title: "Express Appreciation", category: "Social", description: "Tell someone what they mean to you", instructions: ["Think of someone who has positively impacted your life", "Send them a genuine message or tell them in person", "Be specific: 'I appreciate you because...'", "Notice how both of you feel afterward"], evidence: "Expressing gratitude to others boosts happiness for both the giver and receiver", url: "https://greatergood.berkeley.edu/article/item/how_gratitude_changes_you_and_your_brain", source: "Greater Good Science Center", color: "from-amber-300 to-orange-400", burnoutTrigger: "low" },
{ id: 'group-activity', title: "Do Something Together", category: "Social", description: "Shared activities reduce loneliness fast", instructions: ["Invite someone to do an activity with you (walk, cook, watch a film)", "It doesn't need to be deep — just fun and shared", "Put phones away during the activity", "Reflect on how you feel compared to doing it alone"], evidence: "Shared experiences create stronger bonds than conversation alone", url: "https://greatergood.berkeley.edu/article/item/shared_experiences_are_amplified", source: "Greater Good Science Center", color: "from-green-300 to-teal-400", burnoutTrigger: "low" },
{ id: 'conflict-resolution', title: "Repair a Relationship", category: "Social", description: "Address tension before it becomes distance", instructions: ["Identify a relationship that feels tense or unresolved", "Choose a calm moment to reach out", "Use 'I felt...' instead of 'You always...'", "Focus on understanding, not winning"], evidence: "Resolving interpersonal conflict reduces anxiety and improves emotional wellbeing", url: "https://www.apa.org/topics/anger/conflict", source: "American Psychological Association", color: "from-violet-300 to-purple-400", burnoutTrigger: "moderate" },
{ id: 'digital-connection', title: "Meaningful Digital Check-In", category: "Social", description: "Use your phone to actually connect, not just scroll", instructions: ["Text or voice-note one person you haven't spoken to in a while", "Ask a real question: 'How are you actually doing?'", "Avoid passive scrolling — reach out instead", "Even a short genuine message can brighten someone's day"], evidence: "Active digital communication (sending vs. scrolling) is linked to higher wellbeing", url: "https://www.apa.org/news/press/releases/2022/05/social-media-active-passive", source: "American Psychological Association", color: "from-sky-300 to-blue-400", burnoutTrigger: "moderate" },
{ id: 'laughter-therapy', title: "Laughter Therapy", category: "Daily Habits", description: "Laughter is genuinely medicinal", instructions: ["Watch a funny video or clip (5 minutes)", "Text a friend who makes you laugh", "Listen to a comedy podcast", "Even fake-laughing triggers real physical benefits"], evidence: "Laughter reduces stress hormones and boosts endorphins within minutes", url: "https://health.clevelandclinic.org/is-laughing-good-for-you", source: "Cleveland Clinic", color: "from-yellow-300 to-amber-400", burnoutTrigger: "low" },
{ id: 'digital-detox', title: "Tech Detox Break", category: "Daily Habits", description: "Unplug to recharge your mental battery", instructions: ["Set a timer for 30–60 minutes phone-free", "Put device face-down or in another room", "Do something tactile: draw, cook, stretch", "Notice how you feel after the break"], evidence: "Short digital detoxes reduce anxiety and improve sleep quality", url: "https://health.clevelandclinic.org/", source: "Cleveland Clinic", color: "from-slate-300 to-blue-400", burnoutTrigger: "moderate" },
{ id: 'eft-tapping', title: "EFT Tapping", category: "Physical", description: "Tap acupressure points to quickly reduce stress", instructions: ["Tap the side of your hand 7 times while saying 'Even though I feel stressed, I deeply accept myself'", "Tap your eyebrow, side of eye, under eye, under nose, chin, collarbone, under arm", "Tap each point 7 times while focusing on how you feel", "Take a deep breath and notice the shift"], evidence: "EFT reduces cortisol by up to 24% and anxiety symptoms measurably", url: "https://www.healthline.com/health/eft-tapping", source: "Healthline", color: "from-teal-300 to-emerald-400", burnoutTrigger: "high" },
{ id: 'body-scan', title: "Body Scan Meditation", category: "Mindset", description: "Release hidden tension through awareness", instructions: ["Lie or sit comfortably and close your eyes", "Start at your feet and slowly move attention up your body", "Notice any tension, warmth, or tightness without judging", "Breathe into tense areas and consciously release them"], evidence: "Body scan practice reduces pain perception and anxiety within weeks", url: "https://www.mindful.org/beginners-body-scan-meditation/", source: "Mindful.org", color: "from-sky-300 to-blue-400", burnoutTrigger: "moderate" },
{ id: 'pomodoro', title: "Pomodoro Work Breaks", category: "Daily Habits", description: "Structure study time to protect your energy", instructions: ["Set a timer for 25 minutes of focused work", "When it rings, take a 5-minute break (stand, stretch, breathe)", "After 4 rounds, take a 20-minute longer break", "Track what you complete — small wins add up"], evidence: "Structured breaks prevent cognitive fatigue and improve retention", url: "https://www.healthline.com/health/pomodoro-technique", source: "Healthline", color: "from-orange-300 to-red-400", burnoutTrigger: "moderate" },
{ id: 'creative-expression', title: "Creative Expression", category: "Daily Habits", description: "Draw, doodle, or create to process emotions", instructions: ["Grab any pen/paper or use your phone", "Draw, doodle, or write freely for 10 minutes", "Don't judge the output — focus on the process", "Notice any emotions that surface while creating"], evidence: "Creative activities lower cortisol and improve emotional processing", url: "https://www.apa.org/monitor/2015/07-08/creative-expression", source: "APA", color: "from-pink-300 to-violet-400", burnoutTrigger: "low" },
{ id: 'worry-time', title: "Scheduled Worry Time", category: "Mindset", description: "Contain worry to a specific window", instructions: ["Pick a 15-minute 'worry slot' each day", "When a worry arises outside that time, note it down and delay it", "During worry time, actively think through your concerns", "When time is up, move on with your day"], evidence: "Containing worry reduces intrusive thoughts by 35% in CBT research", url: "https://www.psychologytools.com/self-help/worry", source: "Psychology Tools", color: "from-yellow-300 to-orange-400", burnoutTrigger: "moderate" },
{ id: 'walking-meditation', title: "Walking Meditation", category: "Physical", description: "Combine movement and mindfulness", instructions: ["Walk slowly in a quiet space for 10–15 minutes", "Focus on the sensation of each step", "Notice sounds, smells, and sights around you", "When your mind wanders, gently return to your feet"], evidence: "Walking meditation reduces rumination and improves mood within one session", url: "https://www.mindful.org/how-to-practice-walking-meditation/", source: "Mindful.org", color: "from-green-300 to-teal-400", burnoutTrigger: "moderate" },
{ id: 'cold-shower', title: "Cold Shower Protocol", category: "Physical", description: "Use cold exposure to reset your nervous system", instructions: ["Shower at your normal temperature first", "Gradually reduce to cool, then cold for the last 30–90 seconds", "Focus on slow, controlled breathing throughout", "Notice the alertness and calm afterward"], evidence: "Cold exposure activates the vagus nerve and reduces anxiety within minutes", url: "https://health.clevelandclinic.org/cold-shower-benefits", source: "Cleveland Clinic", color: "from-cyan-300 to-blue-400", burnoutTrigger: "high" },
{ id: 'power-posing', title: "Power Posing", category: "Physical", description: "Shift your mindset through body language", instructions: ["Stand tall with feet wide, hands on hips", "Hold this expansive posture for 2 minutes", "Or stretch your arms above your head in a V shape", "Notice any shift in how confident or calm you feel"], evidence: "Expansive postures can reduce feelings of stress and increase perceived control", url: "https://www.health.harvard.edu/blog/power-poses", source: "Harvard Health", color: "from-amber-300 to-orange-400", burnoutTrigger: "moderate" },
{ id: 'strengths-reflection', title: "Strengths Reflection", category: "Mindset", description: "Reconnect with what you do well", instructions: ["Write down 5 personal strengths or things you've done well recently", "Pick one strength and describe a time it helped you", "Reflect: how can this strength help you right now?", "Re-read this whenever you feel self-doubt"], evidence: "Strengths-based reflection builds self-efficacy and reduces burnout", url: "https://positivepsychology.com/strengths-reflection/", source: "Positive Psychology", color: "from-violet-300 to-pink-400", burnoutTrigger: "low" }
];


const THEME_COLORS = [
  { bg: 'bg-primary', text: 'text-primary-foreground' },
  { bg: 'bg-secondary', text: 'text-secondary-foreground' },
  { bg: 'bg-accent', text: 'text-accent-foreground' },
];

const categories = ["All", "Quick Relief", "Physical", "Mindset", "Daily Habits", "Social"];

function StarRating({ value, onChange, size = 7, readonly = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) =>
      <button
        key={star}
        type="button"
        disabled={readonly}
        onClick={() => onChange?.(star)}
        onMouseEnter={() => !readonly && setHovered(star)}
        onMouseLeave={() => !readonly && setHovered(0)}
        className={`transition-transform ${!readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}>
        
          <Star className={`w-${size} h-${size} transition-colors ${(hovered || value) >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>
      )}
    </div>);

}

export default function CopingMechanisms() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const [showMore, setShowMore] = useState(false);

  // While a coping tool overlay or rating modal is open, disable swipe-nav.
  useEffect(() => { if (activeTool || showRatingModal) return lockSwipe(); }, [activeTool, showRatingModal]);

  // Auto-open tool from URL param (e.g. ?tool=box-breathing)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toolId = params.get('tool');
    if (toolId) {
      const tool = copingTools.find(t => t.id === toolId);
      if (tool) setActiveTool(tool);
    }
  }, []);

  // Stressor-matched tools from URL param (e.g. ?stressors=exams,homework)
  const stressorToolIds = useMemo(() => {
    const STRESSOR_TOOL_MAP = {
      exams: ['4-7-8-breathing', 'worst-best-likely', 'pomodoro'],
      homework: ['pomodoro', 'worry-time', 'box-breathing'],
      social_pressure: ['self-compassion-break', 'name-it-tame-it', 'digital-detox'],
      friendship_conflict: ['conflict-resolution', 'journaling', 'self-compassion-break'],
      family: ['safe-place-imagery', 'progressive-relaxation', 'journaling'],
      future_anxiety: ['worst-best-likely', 'strengths-reflection', 'worry-time'],
      self_image: ['self-compassion-break', 'positive-affirmations', 'strengths-reflection'],
      extracurriculars: ['pomodoro', 'movement-boost', 'digital-detox'],
    };
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('stressors');
    if (!raw) return [];
    const stressors = raw.split(',');
    const seen = new Set();
    const ids = [];
    for (const s of stressors) {
      for (const id of (STRESSOR_TOOL_MAP[s] || [])) {
        if (!seen.has(id) && ids.length < 4) { seen.add(id); ids.push(id); }
      }
    }
    return ids;
  }, []);

  const stressorHighlightedTools = stressorToolIds
    .map(id => copingTools.find(t => t.id === id))
    .filter(Boolean);
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['copingToolRatings'] });
    queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
  }, [queryClient]);
  const { isPulling, pullDistance, threshold } = usePullToRefresh(handleRefresh);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: toolRatings = [] } = useQuery({
    queryKey: ['copingToolRatings'],
    queryFn: () => base44.entities.CopingToolRating.filter({ created_by: user?.email }),
    enabled: !!user
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ['activityLogs'],
    queryFn: () => base44.entities.ActivityLog.filter({ created_by: user?.email }, '-activity_date', 500),
    enabled: !!user
  });

  const triedToolIds = new Set(activityLogs.filter(l => l.activity_type === 'coping_tool' && l.reference_id).map(l => l.reference_id));

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.filter({ created_by: user?.email }, '-date', 3),
    enabled: !!user
  });

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0];
    }
  });

  const rateTool = useMutation({
    mutationFn: async ({ toolId, rating, notes }) => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      const prevLeaves = getBiomeBalance(profile);
      const existing = toolRatings.find((r) => r.tool_id === toolId);
      if (existing) {
        await base44.entities.CopingToolRating.update(existing.id, { rating, notes, tried_count: (existing.tried_count || 0) + 1 });
      } else {
        await base44.entities.CopingToolRating.create({ tool_id: toolId, rating, notes, tried_count: 1 });
      }
      await Promise.all([
      base44.entities.ActivityLog.create({ activity_type: 'rating_given', points_earned: 5, reference_id: toolId }),
      base44.entities.UserProfile.update(profile.id, { points: (profile.points || 0) + 5, balances: addBiomeCurrency(profile, 10).balances })]
      );
      return prevLeaves;
    },
    onSuccess: (prevLeaves) => {
      triggerLeafReward(10, prevLeaves);
      queryClient.invalidateQueries({ queryKey: ['copingToolRatings'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setShowRatingModal(false);
      setSelectedTool(null);
      setRating(0);
      setNotes('');
    }
  });

  const toggleSaved = useMutation({
    mutationFn: async (toolId) => {
      const existing = toolRatings.find((r) => r.tool_id === toolId);
      if (existing) {
        await base44.entities.CopingToolRating.update(existing.id, { saved: !existing.saved });
      } else {
        await base44.entities.CopingToolRating.create({ tool_id: toolId, rating: 0, tried_count: 0, saved: true });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['copingToolRatings'] })
  });

  const calculateBurnoutLevel = () => {
    if (dailyTrackers.length < 1) return 'unknown';
    const avg = dailyTrackers.slice(0, 3);
    const avgP = avg.reduce((s, t) => s + (t.pressure_score || 5), 0) / avg.length;
    const avgM = avg.reduce((s, t) => s + (t.mood_score || 5), 0) / avg.length;
    const score = Math.max(0, (avgP * 2 - avgM) / 2);
    if (score >= 7) return 'high';
    if (score >= 4) return 'moderate';
    return 'low';
  };

  const burnoutLevel = calculateBurnoutLevel();

  const getUserRating = (toolId) => toolRatings.find((r) => r.tool_id === toolId);

  const getGoToTools = () => {
    const highRated = toolRatings
      .filter(r => r.rating >= 4 && r.tried_count >= 2)
      .sort((a, b) => b.rating - a.rating || b.tried_count - a.tried_count)
      .slice(0, 2)
      .map(r => copingTools.find(t => t.id === r.tool_id))
      .filter(Boolean);
    return highRated;
  };

  const isRatedAndTried = (tool) => {
    return triedToolIds.has(tool.id);
  };

  const isSaved = (toolId) => {
    const r = getUserRating(toolId);
    return r?.saved;
  };

  const getSuggestedTools = () => {
    if (burnoutLevel === 'unknown') return [];
    return copingTools.filter((t) => t.burnoutTrigger === burnoutLevel && !isRatedAndTried(t)).slice(0, 2);
  };

  const savedTools = copingTools.filter((t) => isSaved(t.id));
  const goToTools = getGoToTools();

  const filteredTools = (selectedCategory === "All" ? copingTools : copingTools.filter((t) => t.category === selectedCategory))
    .sort((a, b) => {
      const aUsed = isRatedAndTried(a);
      const bUsed = isRatedAndTried(b);
      if (aUsed && !bUsed) return -1;
      if (!aUsed && bUsed) return 1;
      return 0;
    });

  const NEW_TOOLS_INITIAL = 4;
  const usedTools = selectedCategory === "All" ? filteredTools.filter((t) => isRatedAndTried(t)) : [];
  const newTools = selectedCategory === "All" ? filteredTools.filter((t) => !isRatedAndTried(t)) : [];
  const hasMoreNew = selectedCategory === "All" && !showMore && newTools.length > NEW_TOOLS_INITIAL;
  const displayTools = selectedCategory === "All"
    ? [...usedTools, ...newTools.slice(0, showMore ? newTools.length : NEW_TOOLS_INITIAL)]
    : filteredTools;

  const suggestedTools = getSuggestedTools();

  const handleTryIt = async (tool) => {
    setActiveTool(tool);
  };

  const handleFinishTool = async (tool) => {
    setActiveTool(null);
    const user = await base44.auth.me();
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
    const profile = profiles[0];
    const prevLeaves = getBiomeBalance(profile);
    await Promise.all([
    base44.entities.ActivityLog.create({ activity_type: 'coping_tool', points_earned: 10, reference_id: tool.id }),
    base44.entities.UserProfile.update(profile.id, { points: (profile.points || 0) + 15, balances: addBiomeCurrency(profile, 10).balances })]
    );
    triggerLeafReward(10, prevLeaves);
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    queryClient.invalidateQueries({ queryKey: ['activityLogs'] });
    setSelectedTool(tool);
    setRating(0);
    setNotes('');
    setShowRatingModal(true);
  };

  const CATEGORY_EMOJI = {
    'Quick Relief': '⚡',
    'Physical': '🏃',
    'Mindset': '🧠',
    'Daily Habits': '🌿',
    'Social': '💬',
  };

  const CARD_COLORS = [
    { bg: 'bg-primary', text: 'text-primary-foreground' },
    { bg: 'bg-accent', text: 'text-accent-foreground' },
  ];
  // Scattered pattern — not a simple alternation, feels more random
  const COLOR_SCATTER = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1];

  const ToolCard = ({ tool, colorIndex = 0 }) => {
    const userRating = getUserRating(tool.id);
    const saved = isSaved(tool.id);
    const tried = isRatedAndTried(tool);
    const cc = CARD_COLORS[COLOR_SCATTER[colorIndex % COLOR_SCATTER.length]];
    return (
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        onClick={() => handleTryIt(tool)}
        className="cursor-pointer"
      >
        <div className={`relative overflow-hidden rounded-2xl ${cc.bg} shadow-md lily-tool`}>
          {/* Decorative blob */}
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-8 translate-x-8" />

          <div className="relative p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0 pr-2">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`${cc.text} opacity-80 text-xs font-semibold inline-flex items-center gap-1`}>
                    <WinEmoji emoji={CATEGORY_EMOJI[tool.category] || '✨'} size={14} className="inline-block align-middle" /> {tool.category}
                  </span>
                  {tried && <span className={`${cc.text} opacity-60 text-xs`}>· ✓ tried</span>}
                </div>
                <h3 className={`font-black ${cc.text} text-base leading-tight`}>{tool.title}</h3>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {userRating?.tried_count >= 1 && <StarRating value={userRating.rating} size={3} readonly />}
                <button
                  onClick={(e) => { e.stopPropagation(); toggleSaved.mutate(tool.id); }}
                  className={`transition-transform hover:scale-110 ${saved ? cc.text : `${cc.text} opacity-40`}`}
                >
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <p className={`${cc.text} opacity-80 text-sm mb-3 leading-snug`}>{tool.description}</p>

            <div className="flex items-center justify-between">
              <span className={`${cc.text} opacity-60 text-xs`}>{tool.instructions.length} steps · tap to try</span>
              <span className="bg-white/20 text-primary-foreground text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1">
                <CurrencyIcon profile={userProfile} className="w-3.5 h-3.5" /> +10
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen lily-coping">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <PullToRefreshIndicator isPulling={isPulling} pullDistance={pullDistance} threshold={threshold} />
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Coping Tools</h1>
          <p className="text-muted-foreground mt-1">Evidence-based techniques that work</p>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <Card className="border-2 border-red-200 shadow-md bg-gradient-to-r from-red-50 to-rose-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3 mb-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 text-sm">Need Help Right Now?</h3>
                  <p className="text-xs text-red-700 mt-1">If you're in crisis, reach out immediately:</p>
                </div>
              </div>
              <div className="space-y-2">
                <a href="tel:988" className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all">
                  <span className="text-sm font-medium text-slate-800">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-4 h-4 text-red-600" />
                </a>
                <a href="sms:741741?body=HELLO" className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all">
                  <span className="text-sm font-medium text-slate-800">Crisis Text Line: Text HELLO to 741741</span>
                  <MessageSquare className="w-4 h-4 text-red-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stressor-Matched Tools (from check-in redirect) */}
        {stressorHighlightedTools.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <WinEmoji emoji="⚡" size={16} className="inline-block align-middle" />
              <h2 className="text-sm font-semibold text-rose-700">For your stress right now</h2>
            </div>
            <div className="space-y-3">
              {stressorHighlightedTools.map((tool, i) => (
                <Card key={tool.id} className="border-0 shadow-md bg-gradient-to-r from-rose-50 to-orange-50 overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-rose-400 to-orange-400" />
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-slate-800">{tool.title}</h3>
                      <Badge className="bg-rose-100 text-rose-700 border-0 text-xs inline-flex items-center gap-1">Matched <WinEmoji emoji="⚡" size={12} className="inline-block align-middle" /></Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{tool.description}</p>
                    <Button size="sm" onClick={() => handleTryIt(tool)} className="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs">
                      Try This Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Suggested Tools */}
        {burnoutLevel !== 'unknown' && suggestedTools.length > 0 &&
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1"><WinEmoji emoji="💡" size={16} className="inline-block align-middle" /> Suggested For You</h2>
            <div className="space-y-3">
              {suggestedTools.map((tool, i) => {
                const tc = THEME_COLORS[i % THEME_COLORS.length];
                return (
                  <Card key={tool.id} className={`border-0 shadow-md ${tc.bg} lily-sugg`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`font-bold ${tc.text}`}>{tool.title}</h3>
                        <Badge className={`${tc.text} bg-white/20 text-xs backdrop-blur border-0`}>Recommended</Badge>
                      </div>
                      <p className={`text-sm ${tc.text} opacity-80 mb-2`}>{tool.description}</p>
                      <Button size="sm" onClick={() => handleTryIt(tool)} className={`w-full bg-white/20 hover:bg-white/30 ${tc.text} backdrop-blur border-0`}>
                        Try This Now
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        }

        {/* Go-To Tools */}
        {goToTools.length > 0 &&
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1">
              <WinEmoji emoji="⭐" size={16} className="inline-block align-middle" /> Your Go-To Tools
            </h2>
            <div className="space-y-3">
              {goToTools.map((tool, i) => {
                const tc = THEME_COLORS[(i + 2) % THEME_COLORS.length];
                return (
                  <Card key={tool.id} className={`border-0 shadow-md ${tc.bg} lily-goto`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-bold ${tc.text}`}>{tool.title}</h3>
                        <Badge className={`${tc.text} bg-white/20 text-xs backdrop-blur border-0 inline-flex items-center gap-1`}>Go-To <WinEmoji emoji="⭐" size={12} className="inline-block align-middle" /></Badge>
                      </div>
                      <p className={`text-sm ${tc.text} opacity-80 mb-2`}>{tool.description}</p>
                      <Button size="sm" onClick={() => handleTryIt(tool)} className={`w-full bg-white/20 hover:bg-white/30 ${tc.text} backdrop-blur border-0`}>
                        Try It Again
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        }

        {/* Saved Mechanisms */}
        {savedTools.length > 0 &&
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1">
              <BookmarkCheck className="w-4 h-4 text-primary" /> Saved Mechanisms
            </h2>
            <div className="space-y-3">
              {savedTools.map((tool, i) => <ToolCard key={tool.id} tool={tool} colorIndex={i} />)}
            </div>
          </motion.div>
        }

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {categories.map((cat) =>
          <Button key={cat} size="sm" variant={selectedCategory === cat ? "default" : "outline"}
          onClick={() => { setSelectedCategory(cat); setShowMore(false); }}
          className={`lily-cat ${selectedCategory === cat ?
          "bg-primary text-primary-foreground border-0 whitespace-nowrap" :
          "bg-white/70 text-slate-600 border-slate-200 whitespace-nowrap hover:bg-white"}`}>
              {cat}
            </Button>
          )}
        </div>

        {/* All Tools */}
        <div className="grid grid-cols-2 gap-3">
          {displayTools.map((tool, index) =>
          <motion.div key={tool.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(0.2 + index * 0.03, 0.5) }}>
              <ToolCard tool={tool} colorIndex={index} />
            </motion.div>
          )}
        </div>

        {hasMoreNew && (
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => setShowMore(true)}
              className="w-full bg-white/70 border-slate-200 text-slate-700 hover:bg-white"
            >
              See more new tools ({newTools.length - NEW_TOOLS_INITIAL} more)
            </Button>
          </div>
        )}

        {/* Active Tool Animation Overlay */}
        <AnimatePresence>
          {activeTool &&
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-0"
          onClick={() => setActiveTool(null)}>
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', bounce: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-card rounded-t-3xl shadow-2xl pb-8"
            style={{ maxHeight: '90vh', overflowY: 'auto' }}>
                <div className="bg-primary p-5 rounded-t-3xl">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-white font-bold text-lg">{activeTool.title}</h2>
                      <p className="text-white/80 text-sm mt-0.5">{activeTool.description}</p>
                    </div>
                    <button onClick={() => setActiveTool(null)} className="text-white/70 hover:text-white ml-2">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="mx-1 my-6 px-2">
                   <CopingAnimation toolId={activeTool.id} />
                   {activeTool.id === 'worry-time' ? <WorryDump /> : <WritingPromptTool toolId={activeTool.id} />}
                   {!['box-breathing', '4-7-8-breathing', 'bhf-breathing'].includes(activeTool.id) &&
                <div className="bg-muted rounded-lg p-3 mb-3">
                     <p className="text-xs font-semibold text-foreground mb-2">How to do it:</p>
                     <ol className="space-y-1">
                       {activeTool.instructions.map((instr, i) =>
                   <li key={i} className="text-xs text-muted-foreground flex gap-2">
                           <span className="font-semibold text-primary">{i + 1}.</span>
                            <span>{instr}</span>
                          </li>
                    )}
                      </ol>
                    </div>
                }
                  <button onClick={() => handleFinishTool(activeTool)} className="bg-primary text-primary-foreground my-6 pt-3 pr-12 pb-3 pl-12 text-sm font-bold rounded-xl w-full">
                  
                    {"✓ I Did It! (+"}
                    <CurrencyIcon profile={userProfile} className="w-4 h-4" />{" +10)"}
                     </button>
                </div>
              </motion.div>
            </motion.div>
          }
        </AnimatePresence>

        {/* Rating Modal */}
        <AnimatePresence>
          {showRatingModal && selectedTool &&
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowRatingModal(false)}>
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
                <Card className="border-0 shadow-xl bg-card">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-foreground text-lg mb-1">How did it work for you?</h3>
                    <p className="text-sm text-muted-foreground mb-5">Rate: {selectedTool.title}</p>
                    <div className="flex justify-center mb-5">
                      <StarRating value={rating} onChange={setRating} size={9} />
                    </div>
                    <Textarea placeholder="Any notes? (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="mb-4 bg-slate-50 border-slate-200" rows={3} />
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setShowRatingModal(false)} className="flex-1">Cancel</Button>
                      <Button onClick={() => rateTool.mutate({ toolId: selectedTool.id, rating, notes })}
                    disabled={rating === 0 || rateTool.isPending}
                    className="flex-1 bg-primary text-primary-foreground">
                        {rateTool.isPending ? 'Saving...' : (
                          <span className="inline-flex items-center gap-1">Submit (+5 ·
                            <CurrencyIcon profile={userProfile} className="w-3.5 h-3.5" /> +10)
                          </span>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          }
        </AnimatePresence>
      </div>
    </div>);

}