import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen, Award, ChevronDown, ChevronUp, Zap, Brain, Moon, Users, Dumbbell, Apple, Smartphone, Lightbulb, GraduationCap } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import WinEmoji from '@/components/WinEmoji';

const studies = [
  {
    id: 'exercise-depression',
    title: "Why Moving Your Body Helps Your Mind",
    bullets: [
      "Exercise releases feel-good chemicals called endorphins in your brain",
      "Just 30 minutes of walking 3x per week can reduce anxiety and depression",
      "You don't need a gym - dancing, sports, or walking count too",
      "Regular movement helps you sleep better and feel more energized"
    ],
    impact: "For teens juggling school stress, regular exercise can be a game-changer. It's like giving your brain a natural boost without any side effects.",
    category: "Exercise",
    url: "https://www.mayoclinic.org/diseases-conditions/depression/in-depth/depression-and-exercise/art-20046495",
    source: "Mayo Clinic",
    color: "from-emerald-400 to-teal-500"
  },
  {
    id: 'sleep-mental-health',
    title: "Sleep: Your Brain's Reset Button",
    bullets: [
      "Good sleep hygiene reduces anxiety and depression symptoms significantly",
      "Consistent sleep schedules improve focus and academic performance",
      "7-9 hours of sleep helps your brain process emotions and memories",
      "Poor sleep makes stress feel 10x worse than it really is"
    ],
    impact: "When you're staying up late studying or scrolling your phone, you're actually making it harder to handle stress the next day. Quality sleep = better grades + better mood.",
    category: "Sleep",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10105495/",
    source: "National Library of Medicine",
    color: "from-indigo-400 to-purple-500"
  },
  {
    id: 'social-connection',
    title: "Your Friends Are Medicine (Science Says So)",
    bullets: [
      "Meaningful social connections reduce loneliness by 40%",
      "Having supportive friends protects against depression and anxiety",
      "Quality matters more than quantity - a few close friends beats 100 followers",
      "School connectedness directly improves mental health outcomes"
    ],
    impact: "Feeling isolated? You're not alone. Building real connections with even 1-2 people who get you can dramatically improve your mental health.",
    category: "Social",
    url: "https://www.sciencedirect.com/science/article/pii/S2212657025000054",
    source: "Mental Health & Prevention Journal",
    color: "from-blue-400 to-indigo-500"
  },
  {
    id: 'mindfulness-anxiety',
    title: "Mindfulness: The Anxiety Antidote",
    bullets: [
      "Just 10 minutes daily of mindfulness cuts test anxiety by 31%",
      "Works by training your brain to focus on now, not 'what ifs'",
      "Reduces physical anxiety symptoms like racing heart and sweating",
      "Benefits show up after just one week of practice"
    ],
    impact: "Before your next big exam, try a quick mindfulness exercise. Your anxious brain will thank you, and your test scores might too.",
    category: "Mindfulness",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11884040/",
    source: "BMC Psychology",
    color: "from-violet-400 to-purple-500"
  },
  {
    id: 'social-media-mental-health',
    title: "Social Media & Teen Mental Health",
    bullets: [
      "47% of teens say social media makes them feel anxious or depressed",
      "Taking breaks from social media reduces anxiety and improves sleep",
      "Curating your feed matters - unfollow accounts that make you feel bad",
      "Real-life connections beat online interactions for mental health"
    ],
    impact: "Your Instagram feed might be hurting more than helping. Consider a digital detox or at least unfollowing accounts that trigger comparison.",
    category: "Social",
    url: "https://www.pewresearch.org/internet/2025/04/22/teens-social-media-and-mental-health/",
    source: "Pew Research Center",
    color: "from-purple-400 to-violet-500"
  },
  {
    id: 'yale-social-media-guide',
    title: "A Parent's Guide to Teen Social Media Use",
    bullets: [
      "Setting boundaries around social media use improves teen wellbeing",
      "Late-night scrolling disrupts sleep and next-day mood",
      "Social comparison on apps increases depression risk",
      "Open communication about online experiences helps teens cope"
    ],
    impact: "Limiting screen time before bed and having tech-free zones can make a real difference in how you feel day-to-day.",
    category: "Social",
    url: "https://www.yalemedicine.org/news/social-media-teen-mental-health-a-parents-guide",
    source: "Yale Medicine",
    color: "from-blue-400 to-cyan-500"
  },
  {
    id: 'mayo-teens-social-media',
    title: "Healthy Social Media Habits for Teens",
    bullets: [
      "Monitor your own social media use and how it makes you feel",
      "Be mindful of FOMO (fear of missing out) triggers",
      "Use privacy settings to protect your mental space",
      "Remember: people only post highlights, not reality"
    ],
    impact: "You control your digital environment. Mute, block, and curate your feeds to protect your peace.",
    category: "Social",
    url: "https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/teens-and-social-media-use/art-20474437",
    source: "Mayo Clinic",
    color: "from-violet-400 to-purple-500"
  },
  {
    id: 'hopkins-social-media-children',
    title: "Social Media Impact on Young Minds",
    bullets: [
      "Excessive use linked to increased rates of anxiety and depression",
      "Cyberbullying affects 1 in 5 teens online",
      "Positive use: connecting with supportive communities",
      "Balance is key - set time limits and stick to them"
    ],
    impact: "Social media isn't all bad, but moderation is crucial. Find your healthy balance.",
    category: "Social",
    url: "https://www.hopkinsmedicine.org/health/wellness-and-prevention/social-media-and-mental-health-in-children-and-teens",
    source: "Johns Hopkins Medicine",
    color: "from-teal-400 to-green-500"
  },
  {
    id: 'stress-management-students',
    title: "Managing Academic Stress Effectively",
    bullets: [
      "Breaking tasks into smaller chunks reduces overwhelm",
      "Short study breaks improve focus and retention",
      "Stress management skills improve test performance",
      "Asking for help is a strength, not a weakness"
    ],
    impact: "Feeling buried under assignments? Try the Pomodoro technique: 25 minutes focused work, 5-minute break.",
    category: "Academic",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3601560/",
    source: "PMC - Stress Management",
    color: "from-teal-400 to-cyan-500"
  },
  {
    id: 'exercise-brain-health',
    title: "Exercise Boosts Brain Power",
    bullets: [
      "Physical activity increases focus and academic performance",
      "Even 20 minutes of movement improves memory",
      "Exercise is as effective as medication for mild-moderate depression",
      "Team sports build social skills while improving fitness"
    ],
    impact: "Need better grades? Hit the gym or go for a run - your brain will thank you.",
    category: "Exercise",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4274618/",
    source: "PMC - Exercise & Brain Health",
    color: "from-green-400 to-emerald-500"
  },
  {
    id: 'teen-brain-development',
    title: "Understanding the Teen Brain",
    bullets: [
      "The teen brain is still developing until age 25",
      "Emotional control and decision-making improve with age",
      "Stress affects teen brains differently than adult brains",
      "Understanding your brain helps you be kinder to yourself"
    ],
    impact: "Your brain is under construction - that's why emotions feel so intense. You're not broken, you're developing.",
    category: "Brain Science",
    url: "https://www.aacap.org/AACAP/Families_and_Youth/Facts_for_Families/FFF-Guide/The-Teen-Brain-Behavior-Problem-Solving-and-Decision-Making-095.aspx",
    source: "American Academy of Child & Adolescent Psychiatry",
    color: "from-purple-400 to-indigo-500"
  },
  {
    id: 'adolescent-brain-maturation',
    title: "How Teen Brains Mature",
    bullets: [
      "Emotional regulation improves as the prefrontal cortex develops",
      "Teens are wired to take more risks - it's biological",
      "Sleep needs are higher during adolescence",
      "Stress during teen years can have long-term effects"
    ],
    impact: "Cut yourself some slack - your brain literally isn't finished yet, and that's normal.",
    category: "Brain Science",
    url: "https://www.sciencedirect.com/science/article/pii/S0149763416300811",
    source: "ScienceDirect - Neuroscience & Biobehavioral Reviews",
    color: "from-indigo-400 to-blue-500"
  },
  {
    id: 'harvard-adolescent-brain',
    title: "The Adolescent Brain: Beyond Raging Hormones",
    bullets: [
      "Teen brains are highly adaptable and learn quickly",
      "Emotional intensity serves an evolutionary purpose",
      "Peer influence is strongest during adolescence",
      "Brain changes explain why teens seek novelty"
    ],
    impact: "Your emotions aren't overreactions - they're your developing brain doing its job.",
    category: "Brain Science",
    url: "https://www.health.harvard.edu/mind-and-mood/the-adolescent-brain-beyond-raging-hormones",
    source: "Harvard Health",
    color: "from-violet-400 to-purple-500"
  },
  {
    id: 'teen-sleep-deprivation',
    title: "Teen Sleep Deprivation: An Epidemic",
    bullets: [
      "Only 15% of teens get recommended 8-10 hours of sleep",
      "Sleep loss affects mood, grades, and physical health",
      "Early school start times worsen teen sleep problems",
      "Chronic sleep debt increases depression and anxiety risk"
    ],
    impact: "Pulling all-nighters? You're hurting your grades, not helping them. Sleep is when your brain consolidates learning.",
    category: "Sleep",
    url: "https://med.stanford.edu/news/all-news/2015/10/among-teens-sleep-deprivation-an-epidemic.html",
    source: "Stanford Medicine",
    color: "from-blue-400 to-indigo-500"
  },
  {
    id: 'sleep-adolescent-health',
    title: "Why Teens Need More Sleep",
    bullets: [
      "Biological shifts make teens naturally stay up later",
      "Insufficient sleep impairs judgment and emotional control",
      "Sleep directly impacts academic performance",
      "Consistent sleep schedules matter more than total hours"
    ],
    impact: "Your body clock shifts during puberty - you're not lazy, you're biologically wired to sleep later.",
    category: "Sleep",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3900610/",
    source: "PMC - Sleep & Adolescent Health",
    color: "from-purple-400 to-violet-500"
  },
  {
    id: 'childmind-sleep-deprivation',
    title: "What Happens When Teens Don't Sleep Enough",
    bullets: [
      "Sleep deprivation looks like ADHD or depression",
      "Tired teens are more irritable and moody",
      "Lack of sleep increases risk-taking behavior",
      "Quality sleep improves emotional resilience"
    ],
    impact: "Feeling depressed or unfocused? Check your sleep first - it might be simpler than you think.",
    category: "Sleep",
    url: "https://childmind.org/article/happens-teenagers-dont-get-enough-sleep/",
    source: "Child Mind Institute",
    color: "from-cyan-400 to-blue-500"
  },
  {
    id: 'cdc-social-connectedness',
    title: "Social Connection Protects Mental Health",
    bullets: [
      "Strong relationships reduce depression and anxiety by 50%",
      "Loneliness has health impacts equivalent to smoking 15 cigarettes/day",
      "Quality relationships buffer against stress",
      "Even one close friend makes a significant difference"
    ],
    impact: "Invest in your friendships - they're literally lifesaving.",
    category: "Social",
    url: "https://www.cdc.gov/social-connectedness/risk-factors/index.html",
    source: "CDC - Social Connectedness",
    color: "from-indigo-400 to-blue-500"
  },
  {
    id: 'ama-loneliness-health',
    title: "Loneliness & Physical Health",
    bullets: [
      "Chronic loneliness weakens immune system function",
      "Social isolation increases inflammation in the body",
      "Loneliness is a significant public health concern",
      "Building connections improves both mental and physical health"
    ],
    impact: "Loneliness isn't just in your head - it affects your whole body. Reach out, connect, heal.",
    category: "Social",
    url: "https://www.ama-assn.org/public-health/behavioral-health/what-doctors-wish-patients-knew-about-loneliness-and-health",
    source: "American Medical Association",
    color: "from-blue-400 to-indigo-500"
  },
  {
    id: 'social-connection-wellbeing',
    title: "How Social Connections Improve Wellbeing",
    bullets: [
      "Positive relationships release oxytocin (the bonding hormone)",
      "Social support improves stress resilience",
      "Group activities boost mood more than solo activities",
      "Helping others improves your own mental health"
    ],
    impact: "Feeling down? Try helping someone else - volunteering boosts happiness as much as therapy.",
    category: "Social",
    url: "https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2025.1555029/full",
    source: "Frontiers in Public Health",
    color: "from-teal-400 to-green-500"
  },
  {
    id: 'apa-social-relationships',
    title: "Social Relationships & Mental Health",
    bullets: [
      "Supportive relationships predict better mental health outcomes",
      "Toxic relationships can be worse than being alone",
      "Quality trumps quantity in friendships",
      "Learning to set boundaries protects mental health"
    ],
    impact: "Not all friendships are healthy. It's okay to distance yourself from relationships that drain you.",
    category: "Social",
    url: "https://psycnet.apa.org/fulltext/2025-81742-001.html",
    source: "American Psychological Association",
    color: "from-violet-400 to-purple-500"
  },
  {
    id: 'nutrition-brain-food',
    title: "Your Brain On Food",
    bullets: [
      "What you eat directly affects how you feel",
      "Omega-3s (in fish, walnuts) reduce depression symptoms",
      "High-sugar diets worsen anxiety and mood swings",
      "Gut health is linked to mental health"
    ],
    impact: "Junk food might taste good, but it's making your mental health worse. Fuel your brain right.",
    category: "Nutrition",
    url: "https://www.health.harvard.edu/blog/nutritional-psychiatry-your-brain-on-food-201511168626",
    source: "Harvard Health",
    color: "from-green-400 to-emerald-500"
  },
  {
    id: 'diet-mental-health',
    title: "How Diet Impacts Mental Wellbeing",
    bullets: [
      "Mediterranean diet reduces depression risk by 33%",
      "Processed foods increase inflammation and worsen mood",
      "Hydration affects concentration and mood",
      "Regular meals stabilize energy and emotions"
    ],
    impact: "Skipping meals or living on energy drinks? You're setting yourself up for mood crashes.",
    category: "Nutrition",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9441951/",
    source: "PMC - Diet & Mental Health",
    color: "from-teal-400 to-green-500"
  },
  {
    id: 'nutrition-mental-health-guide',
    title: "Nutrition For Mental Health",
    bullets: [
      "B vitamins support neurotransmitter production",
      "Iron deficiency mimics depression symptoms",
      "Protein provides amino acids needed for mood regulation",
      "Consistent eating patterns support stable mood"
    ],
    impact: "Your brain is an organ - feed it well, and it'll serve you well.",
    category: "Nutrition",
    url: "https://deconstructingstigma.org/guides/nutrition",
    source: "Deconstructing Stigma",
    color: "from-green-400 to-emerald-500"
  },
  {
    id: 'va-healthy-eating-mental-health',
    title: "Healthy Eating For Better Mental Health",
    bullets: [
      "Balanced meals prevent blood sugar crashes",
      "Antioxidants in fruits/vegetables protect brain cells",
      "Caffeine moderation improves anxiety symptoms",
      "Eating disorders often co-occur with mental health issues"
    ],
    impact: "If you're struggling with mood, take an honest look at what you're eating. Small changes add up.",
    category: "Nutrition",
    url: "https://news.va.gov/140417/healthy-eating-can-improve-mental-health/",
    source: "U.S. Department of Veterans Affairs",
    color: "from-indigo-400 to-purple-500"
  },
  {
    id: 'boost-mental-health-nutrition',
    title: "Boost Mental Health Through Nutrition",
    bullets: [
      "Fermented foods support gut-brain connection",
      "Vitamin D deficiency linked to seasonal depression",
      "Complex carbs provide steady energy for your brain",
      "Mindful eating reduces stress and improves digestion"
    ],
    impact: "Sunlight and yogurt might sound like weird medicine, but they work.",
    category: "Nutrition",
    url: "https://nutrition.org/how-to-boost-mental-health-through-better-nutrition/",
    source: "American Society for Nutrition",
    color: "from-purple-400 to-violet-500"
  },
  {
    id: 'dietary-patterns-mental-health',
    title: "Dietary Patterns & Mental Health",
    bullets: [
      "Plant-based diets show mood benefits",
      "Ultra-processed foods increase depression risk",
      "Regular family meals improve teen mental health",
      "Food security matters - stress about food affects wellbeing"
    ],
    impact: "Eating well doesn't have to be expensive - simple whole foods beat processed junk any day.",
    category: "Nutrition",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8776263/",
    source: "PMC - Dietary Patterns",
    color: "from-emerald-400 to-teal-500"
  },
  {
    id: 'screens-sleep-impact',
    title: "How Screens Sabotage Your Sleep",
    bullets: [
      "Blue light suppresses melatonin production",
      "Screen time before bed delays sleep onset by 30+ minutes",
      "Content (not just light) can increase arousal and anxiety",
      "Screen-free bedtime routines improve sleep quality"
    ],
    impact: "That TikTok binge is stealing your sleep. Try putting your phone away 1 hour before bed.",
    category: "Screen Time",
    url: "https://www.sutterhealth.org/health/screens-and-your-sleep-the-impact-of-nighttime-use",
    source: "Sutter Health",
    color: "from-indigo-400 to-purple-500"
  },
  {
    id: 'digital-media-sleep',
    title: "Digital Media Use & Sleep Problems",
    bullets: [
      "Teens with high screen time sleep 1+ hour less per night",
      "Social media before bed increases next-day fatigue",
      "Gaming can be highly stimulating and delay sleep",
      "Setting device curfews improves sleep duration"
    ],
    impact: "Your phone is keeping you up, and tomorrow-you will hate today-you for it.",
    category: "Screen Time",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11280700/",
    source: "PMC - Digital Media & Sleep",
    color: "from-blue-400 to-cyan-500"
  },
  {
    id: 'smartphone-sleep-quality',
    title: "Smartphones & Sleep Quality",
    bullets: [
      "Keeping phones in bedrooms worsens sleep quality",
      "Notifications during sleep cause micro-awakenings",
      "Morning grogginess often linked to nighttime screen use",
      "Charging phones outside the bedroom helps"
    ],
    impact: "Make your bedroom a phone-free zone. Your sleep (and mental health) will improve drastically.",
    category: "Screen Time",
    url: "https://www.sciencedirect.com/science/article/abs/pii/S2352721824000901",
    source: "ScienceDirect - Sleep Health Journal",
    color: "from-violet-400 to-indigo-500"
  },
  {
    id: 'screen-time-sleep-studies',
    title: "New Research on Screen Time & Sleep",
    bullets: [
      "Even 15 minutes of screen time before bed impacts sleep",
      "E-readers with backlights affect sleep less than phones",
      "Dark mode doesn't fully eliminate blue light effects",
      "Consistent digital detox improves overall sleep patterns"
    ],
    impact: "Want better sleep? Start with one screen-free hour before bed. Just one.",
    category: "Screen Time",
    url: "https://sleepeducation.org/screen-time-and-sleep-what-new-studies-reveal/",
    source: "American Academy of Sleep Medicine",
    color: "from-teal-400 to-cyan-500"
  },
  {
    id: 'smartphone-sleep-intervention',
    title: "Breaking the Phone-Sleep Cycle",
    bullets: [
      "Smartphone interventions can improve teen sleep",
      "Apps that limit evening use show positive results",
      "Self-monitoring screen time increases awareness",
      "Gradual reduction works better than cold turkey"
    ],
    impact: "Download a screen time tracker. You might be shocked how much time you're actually on your phone.",
    category: "Screen Time",
    url: "https://www.nature.com/articles/s41746-024-01348-6",
    source: "Nature - Digital Medicine",
    color: "from-green-400 to-emerald-500"
  },
  {
    id: 'adolescent-screen-sleep',
    title: "Teen Screen Use & Sleep Health",
    bullets: [
      "Screen addiction symptoms predict sleep problems",
      "Bedtime phone use disrupts circadian rhythm",
      "Social media FOMO keeps teens awake",
      "Setting boundaries requires parental involvement and self-discipline"
    ],
    impact: "FOMO is real, but so is sleep deprivation. Your mental health needs that rest more than those likes.",
    category: "Screen Time",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11252550/",
    source: "PMC - Adolescent Screen Use",
    color: "from-blue-400 to-indigo-500"
  }
];

const categoryMeta = {
  "All":        { icon: Lightbulb, color: "from-sky-500 to-blue-600", bg: "bg-sky-50" },
  "Exercise":   { icon: Dumbbell,  color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
  "Sleep":      { icon: Moon,      color: "from-indigo-500 to-purple-600", bg: "bg-indigo-50" },
  "Social":     { icon: Users,     color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
  "Mindfulness":{ icon: Brain,     color: "from-violet-500 to-purple-600", bg: "bg-violet-50" },
  "Academic":   { icon: GraduationCap, color: "from-teal-500 to-cyan-600", bg: "bg-teal-50" },
  "Brain Science":{ icon: Zap,    color: "from-purple-500 to-indigo-600", bg: "bg-purple-50" },
  "Nutrition":  { icon: Apple,     color: "from-green-500 to-emerald-600", bg: "bg-green-50" },
  "Screen Time":{ icon: Smartphone,color: "from-orange-500 to-red-500", bg: "bg-orange-50" },
};

const categories = ["All", "Exercise", "Sleep", "Social", "Mindfulness", "Academic", "Brain Science", "Nutrition", "Screen Time"];

const THEME_COLORS = [
  { bg: 'bg-primary', text: 'text-primary-foreground', border: 'border-primary/30' },
  { bg: 'bg-secondary', text: 'text-secondary-foreground', border: 'border-secondary/30' },
  { bg: 'bg-accent', text: 'text-accent-foreground', border: 'border-accent/30' },
];

function StudyCard({ study, index, onRead }) {
  const [expanded, setExpanded] = useState(false);
  const hookText = study.impact.split('.')[0] + '.';
  const meta = categoryMeta[study.category];
  const Icon = meta?.icon || BookOpen;
  const tc = THEME_COLORS[index % THEME_COLORS.length];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.04 }}
    >
      <Card className="border-0 shadow-md hover:shadow-lg transition-all bg-white overflow-hidden">
        <div className={`h-2 ${tc.bg}`} />
        <CardContent className="p-4">
          {/* Header row */}
          <div className="flex items-start gap-3">
            <div className={`w-11 h-11 rounded-xl ${tc.bg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
              <Icon className={`w-5 h-5 ${tc.text}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" className={`text-xs ${meta?.bg || 'bg-slate-100'} text-slate-700 border-0`}>{study.category}</Badge>
                <span className="text-xs text-slate-400">~2 min</span>
              </div>
              <h3 className="font-bold text-slate-800 text-base leading-snug">{study.title}</h3>
            </div>
            <button onClick={() => setExpanded(e => !e)} className="text-slate-400 hover:text-slate-600 flex-shrink-0 ml-1">
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {/* Hook preview - always visible */}
          <p className="text-sm text-slate-600 mt-3 italic leading-relaxed">"{hookText}"</p>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <ul className="mt-3 space-y-2 mb-3">
                  {study.bullets.map((bullet, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2 bg-slate-50 rounded-lg p-2">
                      <span className="flex-shrink-0 inline-flex items-center"><WinEmoji emoji={['💡','📌','✅','🔑','⚡'][i % 5]} size={16} className="inline-block align-middle" /></span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <div className={`${meta?.bg || 'bg-amber-50'} border rounded-xl p-3 mb-3`}>
                  <p className="text-xs font-bold text-slate-600 mb-1 inline-flex items-center gap-1"><WinEmoji emoji="💬" size={12} className="inline-block align-middle" /> The bottom line</p>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">{study.impact}</p>
                </div>
                <div className="flex items-center justify-between">
                  <a href={study.url} target="_blank" rel="noopener noreferrer" onClick={() => onRead(study.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl ${tc.bg} ${tc.text} text-sm font-semibold shadow-sm`}>
                    <ExternalLink className="w-3 h-3" /> Read Source
                  </a>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-400" /> +10 pts
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!expanded && (
            <button onClick={() => setExpanded(true)}
              className={`mt-3 w-full text-xs font-semibold py-2 rounded-lg ${tc.bg} ${tc.text} opacity-80 hover:opacity-100 transition-opacity`}>
              Tap to learn more ↓
            </button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Studies() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const queryClient = useQueryClient();

  const filteredStudies = selectedCategory === "All" 
    ? studies 
    : studies.filter(s => s.category === selectedCategory);

  const logStudyRead = useMutation({
    mutationFn: async (studyId) => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];
      
      // Award points
      await Promise.all([
        base44.entities.ActivityLog.create({
          activity_type: 'study_read',
          points_earned: 10,
          reference_id: studyId
        }),
        base44.entities.UserProfile.update(profile.id, {
          points: (profile.points || 0) + 10
        })
      ]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    }
  });

  const handleStudyClick = (studyId) => {
    logStudyRead.mutate(studyId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-indigo-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Research For Real Life</h1>
          <p className="text-slate-500 mt-1">Science-backed insights, teenager-friendly · tap to explore</p>
        </motion.div>

        {/* Stats bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mb-6">
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {categories.slice(1).map((cat) => {
              const meta = categoryMeta[cat];
              const Icon = meta.icon;
              const count = studies.filter(s => s.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? 'All' : cat)}
                  className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl border-2 transition-all ${
                    selectedCategory === cat
                      ? `bg-gradient-to-br ${meta.color} border-transparent text-white shadow-md`
                      : `bg-white border-slate-100 text-slate-600 hover:border-slate-200`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium whitespace-nowrap">{cat}</span>
                  <span className={`text-xs font-bold ${selectedCategory === cat ? 'text-white/80' : 'text-slate-400'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Count */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-slate-500">
            {selectedCategory === 'All' ? `${studies.length} studies` : `${filteredStudies.length} in ${selectedCategory}`}
          </span>
          {selectedCategory !== 'All' && (
            <button onClick={() => setSelectedCategory('All')} className="text-xs text-blue-500 hover:underline">View all</button>
          )}
        </div>

        {/* Cards */}
        <div className="space-y-3">
          {filteredStudies.map((study, index) => (
            <StudyCard key={study.id} study={study} index={index} onRead={handleStudyClick} />
          ))}
        </div>
      </div>
    </div>
  );
}