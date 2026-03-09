import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Star, Phone, MessageSquare, Award, AlertCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Textarea } from "@/components/ui/textarea";

const copingTools = [
{
  id: '4-7-8-breathing',
  title: "4-7-8 Breathing",
  category: "Quick Relief",
  description: "Calm your nervous system in under 2 minutes",
  instructions: [
  "Breathe in through your nose for 4 counts",
  "Hold your breath for 7 counts",
  "Breathe out through your mouth for 8 counts",
  "Repeat 4 times"],
  evidence: "Reduces cortisol by 23% and calms anxiety within minutes",
  url: "https://health.clevelandclinic.org/4-7-8-breathing",
  source: "Cleveland Clinic",
  color: "from-sky-400 to-blue-500",
  burnoutTrigger: "high"
},
{
  id: 'box-breathing',
  title: "Box Breathing",
  category: "Quick Relief",
  description: "Military technique for instant calm",
  instructions: [
  "Breathe in for 4 counts",
  "Hold for 4 counts",
  "Breathe out for 4 counts",
  "Hold for 4 counts",
  "Repeat 4 times"],
  evidence: "Used by Navy SEALs to stay calm under pressure",
  url: "https://health.clevelandclinic.org/box-breathing-benefits",
  source: "Cleveland Clinic",
  color: "from-blue-400 to-indigo-500",
  burnoutTrigger: "high"
},
{
  id: 'bhf-breathing',
  title: "Deep Belly Breathing",
  category: "Quick Relief",
  description: "Activate your body's natural relaxation response",
  instructions: [
  "Place one hand on your chest, one on your belly",
  "Breathe in deeply through your nose for 4 counts",
  "Feel your belly rise (not your chest)",
  "Breathe out slowly through your mouth for 6 counts"],
  evidence: "Slows heart rate and lowers blood pressure within minutes",
  url: "https://www.bhf.org.uk/informationsupport/heart-matters-magazine/wellbeing/breathing-exercises",
  source: "British Heart Foundation",
  color: "from-teal-400 to-cyan-500",
  burnoutTrigger: "moderate"
},
{
  id: 'tactical-breather',
  title: "Tactical Breather",
  category: "Quick Relief",
  description: "Combat stress breathing technique",
  instructions: [
  "Breathe in through nose for 4 counts",
  "Hold for 4 counts",
  "Breathe out through mouth for 4 counts",
  "Hold for 4 counts"],
  evidence: "Regulates nervous system and reduces stress hormones",
  url: "https://www.health.harvard.edu/mind-and-mood/try-this-take-a-tactical-breather",
  source: "Harvard Health",
  color: "from-indigo-400 to-purple-500",
  burnoutTrigger: "high"
},
{
  id: 'tipp-skills',
  title: "TIPP Skills (Temperature Reset)",
  category: "Physical",
  description: "Use cold to interrupt intense emotions",
  instructions: [
  "Hold an ice cube or splash cold water on your face",
  "Or take a cold shower",
  "The shock resets your nervous system",
  "Effective for panic attacks and overwhelming emotions"],
  evidence: "Activates dive reflex, instantly calms nervous system",
  url: "https://in.nau.edu/wp-content/uploads/sites/202/TIP-Skills.pdf",
  source: "Northern Arizona University",
  color: "from-cyan-400 to-blue-500",
  burnoutTrigger: "high"
},
{
  id: 'tipp-dbt',
  title: "DBT TIPP Technique",
  category: "Physical",
  description: "Distress tolerance skill for crisis moments",
  instructions: [
  "Temperature: Use cold water",
  "Intense exercise: Do jumping jacks",
  "Paced breathing: Breathe slowly",
  "Paired muscle relaxation: Tense and release"],
  evidence: "Evidence-based DBT technique for emotional regulation",
  url: "https://dialecticalbehaviortherapy.com/distress-tolerance/tipp/",
  source: "DBT Tools",
  color: "from-rose-400 to-pink-500",
  burnoutTrigger: "high"
},
{
  id: 'cold-water-reset',
  title: "Cold Water Reset",
  category: "Physical",
  description: "Interrupt suicidal thoughts or self-harm urges",
  instructions: [
  "Fill a bowl with ice water",
  "Submerge your face for 30 seconds",
  "Or hold ice cubes in your hands",
  "Repeat until urges pass"],
  evidence: "Physiologically interrupts crisis states",
  url: "https://nowmattersnow.org/skill/cold-water/",
  source: "Now Matters Now",
  color: "from-blue-400 to-indigo-500",
  burnoutTrigger: "high"
},
{
  id: 'name-it-tame-it',
  title: "Name It to Tame It",
  category: "Mindset",
  description: "Label your emotions to reduce their intensity",
  instructions: [
  "Notice what you're feeling",
  "Name the emotion specifically (not just 'bad')",
  "Say it out loud or write it down",
  "Notice the feeling lose some power"],
  evidence: "Labeling emotions reduces amygdala activation by 50%",
  url: "https://brownmedpedsresidency.org/self-care-name-it-to-tame-it/",
  source: "Brown Medicine Pediatrics",
  color: "from-purple-400 to-violet-500",
  burnoutTrigger: "moderate"
},
{
  id: 'movement-boost',
  title: "Movement Medicine",
  category: "Physical",
  description: "Move your body to shift your mood",
  instructions: [
  "Do 10 jumping jacks or dance to one song",
  "Go for a 5-minute walk",
  "Stretch for 2 minutes",
  "Any movement counts"],
  evidence: "Even 5 minutes of movement reduces anxiety",
  url: "https://www.mentalhealth.org.uk/explore-mental-health/movement/boost-your-mental-health-moving-more",
  source: "Mental Health Foundation",
  color: "from-green-400 to-emerald-500",
  burnoutTrigger: "low"
},
{
  id: 'safe-place-imagery',
  title: "Safe Place Visualization",
  category: "Mindset",
  description: "Create a mental refuge",
  instructions: [
  "Close your eyes and imagine a safe, peaceful place",
  "Engage all senses: what do you see, hear, smell?",
  "Stay there for 5 minutes",
  "Return to this place whenever you need calm"],
  evidence: "Guided imagery reduces anxiety and improves sleep",
  url: "https://www.dorsetpain.org.uk/Docs/Safe%20Place%20Guided%20Imagery.pdf",
  source: "Dorset Pain Management",
  color: "from-violet-400 to-purple-500",
  burnoutTrigger: "moderate"
},
{
  id: 'self-compassion-break',
  title: "Self-Compassion Break",
  category: "Mindset",
  description: "Treat yourself like you'd treat a good friend",
  instructions: [
  "Acknowledge: 'This is really hard right now'",
  "Remind yourself: 'I'm not alone in struggling'",
  "Place hand on heart and say: 'May I be kind to myself'",
  "Breathe and let it sink in"],
  evidence: "Self-compassion reduces depression and increases resilience",
  url: "https://self-compassion.org/self-compassion-practices/",
  source: "Center for Mindful Self-Compassion",
  color: "from-pink-400 to-rose-500",
  burnoutTrigger: "moderate"
},
{
  id: 'self-compassion-script',
  title: "Self-Compassion Script",
  category: "Mindset",
  description: "Guided self-kindness practice",
  instructions: [
  "Think of a difficulty you're facing",
  "Say: 'May I accept myself as I am'",
  "Say: 'May I give myself the compassion I need'",
  "Breathe and notice how you feel"],
  evidence: "Reduces self-criticism and improves mental health",
  url: "https://www.fammed.wisc.edu/files/webfm-uploads/documents/research/stream/sc-break-script.pdf",
  source: "UW Madison Family Medicine",
  color: "from-amber-400 to-orange-500",
  burnoutTrigger: "moderate"
},
{
  id: 'micro-connections',
  title: "Three Micro-Connections Challenge",
  category: "Social",
  description: "Small social interactions add up",
  instructions: [
  "Make eye contact and smile at 3 people today",
  "Send a quick 'thinking of you' text",
  "Chat with a cashier or barista",
  "Small connections combat loneliness"],
  evidence: "Brief social interactions boost mood and reduce isolation",
  url: "https://chadd.org/adhd-news/adhd-news-adults/attention-join-the-three-micro-connections-a-day-challenge/",
  source: "CHADD",
  color: "from-teal-400 to-cyan-500",
  burnoutTrigger: "low"
},
{
  id: 'worst-best-likely',
  title: "Worst-Best-Most Likely",
  category: "Mindset",
  description: "Reality-check your anxious thoughts",
  instructions: [
  "Identify what you're worried about",
  "Ask: What's the worst that could happen?",
  "Ask: What's the best that could happen?",
  "Ask: What's MOST LIKELY to happen?"],
  evidence: "Cognitive restructuring reduces catastrophic thinking",
  url: "https://midlandareawellbeing.org/lifehacks/life-hack-worst-best-most-likely/",
  source: "Midland Area Wellbeing",
  color: "from-yellow-400 to-amber-500",
  burnoutTrigger: "moderate"
},
{
  id: 'progressive-relaxation',
  title: "Progressive Muscle Relaxation",
  category: "Physical",
  description: "Release tension by tensing and relaxing muscle groups",
  instructions: [
  "Start with your toes - tense for 5 seconds",
  "Release and notice the relaxation",
  "Move up through each muscle group",
  "End with your face and jaw"],

  evidence: "Reduces physical anxiety symptoms by 45%",
  url: "https://www.chop.edu/health-resources/tools-help-stress-progressive-muscle-relaxation",
  source: "Children's Hospital of Philadelphia",
  color: "from-emerald-400 to-teal-500",
  burnoutTrigger: "moderate"
},
{
  id: '5-4-3-2-1-grounding',
  title: "5-4-3-2-1 Grounding",
  category: "Quick Relief",
  description: "Anchor yourself in the present moment",
  instructions: [
  "Name 5 things you can see",
  "Name 4 things you can touch",
  "Name 3 things you can hear",
  "Name 2 things you can smell",
  "Name 1 thing you can taste"],

  evidence: "Stops panic attacks within 2-3 minutes",
  url: "https://www.urmc.rochester.edu/behavioral-health-partners/bhp-blog/april-2018/5-4-3-2-1-coping-technique-for-anxiety",
  source: "University of Rochester Medical Center",
  color: "from-violet-400 to-purple-500",
  burnoutTrigger: "high"
},
{
  id: 'cognitive-reframing',
  title: "Cognitive Reframing",
  category: "Mindset",
  description: "Challenge and change negative thoughts",
  instructions: [
  "Write down the negative thought",
  "Ask: What's the evidence for/against it?",
  "Consider other explanations",
  "Replace with a balanced thought"],

  evidence: "Reduces depression by 50% and anxiety by 40%",
  url: "https://positivepsychology.com/cbt-cognitive-restructuring-cognitive-distortions/",
  source: "Positive Psychology",
  color: "from-amber-400 to-orange-500",
  burnoutTrigger: "moderate"
},
{
  id: 'sleep-hygiene',
  title: "Sleep Hygiene",
  category: "Daily Habits",
  description: "Improve sleep quality to reduce stress",
  instructions: [
  "Same sleep/wake time every day",
  "No screens 1 hour before bed",
  "Keep bedroom cool (65-68°F)",
  "No caffeine after 2pm"],

  evidence: "Improves sleep quality by 35%, reduces next-day anxiety by 28%",
  url: "https://www.ucsfhealth.org/education/tips-for-a-better-nights-sleep",
  source: "UCSF Health",
  color: "from-indigo-400 to-purple-500",
  burnoutTrigger: "moderate"
},
{
  id: 'behavioral-activation',
  title: "Behavioral Activation",
  category: "Daily Habits",
  description: "Do activities you enjoy, even when you don't feel like it",
  instructions: [
  "List 5 things you used to enjoy",
  "Pick one small thing for tomorrow",
  "Do it even if motivation is low",
  "Notice how you feel after"],

  evidence: "As effective as antidepressants for mild-moderate depression",
  url: "https://www.psychologytools.com/self-help/behavioral-activation",
  source: "Psychology Tools",
  color: "from-rose-400 to-pink-500",
  burnoutTrigger: "low"
},
{
  id: 'journaling',
  title: "Journaling for Mental Health",
  category: "Mindset",
  description: "Process emotions and reduce anxiety through writing",
  instructions: [
  "Write for 10-15 minutes daily",
  "Focus on your feelings, not just events",
  "Don't worry about grammar or spelling",
  "Review patterns over time"],

  evidence: "Cuts down negative thoughts and manages uncertainty",
  url: "https://www.nami.org/blog/how-to-use-journaling-as-a-coping-tool/",
  source: "NAMI",
  color: "from-purple-400 to-pink-500",
  burnoutTrigger: "moderate"
}];


const categories = ["All", "Quick Relief", "Physical", "Mindset", "Daily Habits", "Social"];

export default function CopingMechanisms() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');
  const queryClient = useQueryClient();

  const { data: toolRatings = [] } = useQuery({
    queryKey: ['copingToolRatings'],
    queryFn: () => base44.entities.CopingToolRating.list()
  });

  const { data: dailyTrackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: () => base44.entities.DailyTracker.list('-date', 3)
  });

  const rateTool = useMutation({
    mutationFn: async ({ toolId, rating, notes }) => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      const profile = profiles[0];

      const existing = toolRatings.find((r) => r.tool_id === toolId && r.created_by === user.email);

      if (existing) {
        await base44.entities.CopingToolRating.update(existing.id, {
          rating,
          notes,
          tried_count: (existing.tried_count || 0) + 1
        });
      } else {
        await base44.entities.CopingToolRating.create({
          tool_id: toolId,
          rating,
          notes,
          tried_count: 1
        });
      }

      // Award points for rating
      await Promise.all([
      base44.entities.ActivityLog.create({
        activity_type: 'rating_given',
        points_earned: 5,
        reference_id: toolId
      }),
      base44.entities.UserProfile.update(profile.id, {
        points: (profile.points || 0) + 5
      })]
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['copingToolRatings'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setShowRatingModal(false);
      setSelectedTool(null);
      setRating(0);
      setNotes('');
    }
  });

  const calculateBurnoutLevel = () => {
    if (dailyTrackers.length < 3) return 'unknown';
    const avgPressure = dailyTrackers.reduce((sum, t) => sum + (t.pressure_score || 5), 0) / dailyTrackers.length;
    const avgMood = dailyTrackers.reduce((sum, t) => sum + (t.mood_score || 5), 0) / dailyTrackers.length;
    const score = (avgPressure * 2 - avgMood) / 2;
    if (score >= 7) return 'high';
    if (score >= 4) return 'moderate';
    return 'low';
  };

  const burnoutLevel = calculateBurnoutLevel();

  const getUserRating = (toolId) => {
    return toolRatings.find((r) => r.tool_id === toolId);
  };

  const shouldShowTool = (tool) => {
    const userRating = getUserRating(tool.id);
    if (userRating && userRating.rating <= 2 && userRating.tried_count >= 2) {
      return false;
    }
    return true;
  };

  const getSuggestedTools = () => {
    if (burnoutLevel === 'unknown') return [];
    return copingTools.filter((t) => t.burnoutTrigger === burnoutLevel && shouldShowTool(t)).slice(0, 2);
  };

  const filteredTools = (selectedCategory === "All" ?
  copingTools :
  copingTools.filter((t) => t.category === selectedCategory)).
  filter(shouldShowTool);

  const suggestedTools = getSuggestedTools();

  const handleTryIt = async (tool) => {
    // Award points immediately for trying
    const user = await base44.auth.me();
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
    const profile = profiles[0];

    await Promise.all([
    base44.entities.ActivityLog.create({
      activity_type: 'coping_tool',
      points_earned: 15,
      reference_id: tool.id
    }),
    base44.entities.UserProfile.update(profile.id, {
      points: (profile.points || 0) + 15
    })]
    );

    queryClient.invalidateQueries({ queryKey: ['userProfile'] });

    setSelectedTool(tool);
    setShowRatingModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-sage-50/30 to-purple-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6">

          <h1 className="text-2xl font-bold text-slate-800">Coping Tools</h1>
          <p className="text-slate-500 mt-1">Evidence-based techniques that work</p>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6">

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
                <a
                  href="tel:988"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all">

                  <span className="text-sm font-medium text-slate-800">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-4 h-4 text-red-600" />
                </a>
                <a
                  href="sms:741741?body=HELLO"
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all">

                  <span className="text-sm font-medium text-slate-800">Crisis Text Line: Text HELLO to 741741</span>
                  <MessageSquare className="w-4 h-4 text-red-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Suggested Tools Based on Burnout */}
        {burnoutLevel !== 'unknown' && suggestedTools.length > 0 &&
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6">

            <h2 className="text-sm font-semibold text-slate-700 mb-3">💡 Suggested For You</h2>
            <div className="space-y-3">
              {suggestedTools.map((tool) =>
            <Card key={tool.id} className={`border-0 shadow-md bg-gradient-to-br ${tool.color}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-white">{tool.title}</h3>
                      <Badge className="bg-white/30 text-white text-xs backdrop-blur">Recommended</Badge>
                    </div>
                    <p className="text-sm text-white/90 mb-2">{tool.description}</p>
                    <Button
                  size="sm"
                  onClick={() => handleTryIt(tool)}
                  className="w-full bg-white/20 hover:bg-white/30 text-white backdrop-blur">

                      Try This Now
                    </Button>
                  </CardContent>
                </Card>
            )}
            </div>
          </motion.div>
        }

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide mb-6">
          {categories.map((category) =>
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)} className="bg-stone-50 text-blue-400 px-3 text-xs font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow hover:bg-primary/90 h-8 from-sage-500 to-sage-600">


              {category}
            </Button>
          )}
        </div>

        {/* Tools List */}
        <div className="space-y-4">
          {filteredTools.map((tool, index) => {
            const userRating = getUserRating(tool.id);
            return (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}>

                <Card className="border-0 shadow-md hover:shadow-lg transition-all bg-white/80 backdrop-blur">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-slate-800 text-lg">{tool.title}</h3>
                        <Badge variant="secondary" className="mt-1 text-xs">{tool.category}</Badge>
                      </div>
                      {userRating &&
                      <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) =>
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < userRating.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />

                        )}
                        </div>
                      }
                    </div>

                    <p className="text-sm text-slate-600 mb-3">{tool.description}</p>

                    <div className="bg-slate-50 rounded-lg p-3 mb-3">
                      <p className="text-xs font-semibold text-slate-700 mb-2">How to do it:</p>
                      <ol className="space-y-1">
                        {tool.instructions.map((instruction, i) =>
                        <li key={i} className="text-xs text-slate-600 flex gap-2">
                            <span className="font-semibold">{i + 1}.</span>
                            <span>{instruction}</span>
                          </li>
                        )}
                      </ol>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-2 mb-3">
                      <p className="text-xs text-blue-700">{tool.evidence}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleTryIt(tool)} className="bg-gradient-to-r text-[#6b97a8] px-3 text-xs font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow hover:bg-primary/90 h-8 flex-1 from-sage-500 to-sage-600 hover:from-sage-600 hover:to-sage-700">


                        <Award className="w-4 h-4 mr-1" />
                        Try It (+15 pts)
                      </Button>
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700">

                        <ExternalLink className="w-3 h-3" />
                        Source
                      </a>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>);

          })}
        </div>

        {/* Rating Modal */}
        <AnimatePresence>
          {showRatingModal && selectedTool &&
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowRatingModal(false)}>

              <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md">

                <Card className="border-0 shadow-xl bg-white">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-slate-800 text-lg mb-2">How did it work for you?</h3>
                    <p className="text-sm text-slate-600 mb-4">Rate {selectedTool.title}</p>

                    <div className="flex justify-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((star) =>
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110">

                          <Star className="text-amber-100 opacity-100 lucide lucide-star w-8 h-8 fill-amber-400" />


                        </button>
                    )}
                    </div>

                    <Textarea
                    placeholder="Any notes? (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mb-4"
                    rows={3} />


                    <div className="bg-slate-50 text-indigo-300 opacity-100 flex gap-2">
                      <Button
                      variant="outline"
                      onClick={() => setShowRatingModal(false)}
                      className="flex-1">

                        Cancel
                      </Button>
                      <Button
                      onClick={() => rateTool.mutate({ toolId: selectedTool.id, rating, notes })}
                      disabled={rating === 0 || rateTool.isPending} className="bg-gradient-to-r text-indigo-400 px-4 py-2 text-sm font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow hover:bg-primary/90 h-9 flex-1 from-sage-500 to-sage-600">


                        Submit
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