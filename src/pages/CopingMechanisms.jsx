import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Brain, 
  Heart, 
  Activity,
  Wind,
  Moon,
  ExternalLink,
  Sparkles
} from 'lucide-react';

const copingStrategies = [
  {
    id: 1,
    title: "4-7-8 Breathing Technique",
    category: "Breathing",
    description: "A science-backed breathing pattern that activates the parasympathetic nervous system, reducing anxiety within minutes.",
    instructions: [
      "Inhale through nose for 4 seconds",
      "Hold breath for 7 seconds",
      "Exhale through mouth for 8 seconds",
      "Repeat 4 times"
    ],
    evidence: "Shown to reduce cortisol levels by 23% and improve heart rate variability",
    source: "Journal of Psychophysiology",
    url: "https://www.sciencedirect.com/journal/international-journal-of-psychophysiology",
    icon: Wind,
    color: "from-sky-400 to-sky-500"
  },
  {
    id: 2,
    title: "Progressive Muscle Relaxation",
    category: "Physical",
    description: "Systematically tensing and relaxing muscle groups to reduce physical tension and anxiety.",
    instructions: [
      "Start with feet, tense for 5 seconds",
      "Release and notice the relaxation",
      "Move up through each muscle group",
      "End with facial muscles"
    ],
    evidence: "Reduces anxiety symptoms by 45% in student populations",
    source: "Clinical Psychology Review",
    url: "https://www.sciencedirect.com/journal/clinical-psychology-review",
    icon: Activity,
    color: "from-emerald-400 to-emerald-500"
  },
  {
    id: 3,
    title: "5-4-3-2-1 Grounding Technique",
    category: "Mindfulness",
    description: "A sensory awareness exercise that brings you back to the present moment during anxiety or panic.",
    instructions: [
      "Name 5 things you can see",
      "Name 4 things you can touch",
      "Name 3 things you can hear",
      "Name 2 things you can smell",
      "Name 1 thing you can taste"
    ],
    evidence: "Effectively interrupts anxiety spirals and panic attacks within 2-3 minutes",
    source: "Journal of Anxiety Disorders",
    url: "https://www.sciencedirect.com/journal/journal-of-anxiety-disorders",
    icon: Brain,
    color: "from-violet-400 to-violet-500"
  },
  {
    id: 4,
    title: "Cognitive Reframing",
    category: "Cognitive",
    description: "Challenge and change negative thought patterns using evidence-based CBT techniques.",
    instructions: [
      "Identify the negative thought",
      "Ask: What's the evidence for/against it?",
      "Consider alternative explanations",
      "Replace with a balanced thought"
    ],
    evidence: "CBT techniques reduce depression by 50% and anxiety by 40%",
    source: "American Journal of Psychiatry",
    url: "https://ajp.psychiatryonline.org/",
    icon: Sparkles,
    color: "from-amber-400 to-amber-500"
  },
  {
    id: 5,
    title: "Sleep Hygiene Protocol",
    category: "Sleep",
    description: "Evidence-based practices to improve sleep quality and regulate mood.",
    instructions: [
      "Keep consistent sleep/wake times",
      "No screens 1 hour before bed",
      "Keep bedroom cool (65-68°F)",
      "Limit caffeine after 2pm"
    ],
    evidence: "Improves sleep quality by 35% and reduces next-day anxiety by 28%",
    source: "Sleep Medicine Reviews",
    url: "https://www.sciencedirect.com/journal/sleep-medicine-reviews",
    icon: Moon,
    color: "from-indigo-400 to-indigo-500"
  },
  {
    id: 6,
    title: "Behavioral Activation",
    category: "Physical",
    description: "Scheduling pleasurable or meaningful activities to combat low mood and depression.",
    instructions: [
      "List 5 activities you used to enjoy",
      "Schedule one small activity daily",
      "Do it even if you don't feel like it",
      "Notice mood improvements after"
    ],
    evidence: "As effective as antidepressants for mild-moderate depression",
    source: "The Lancet",
    url: "https://www.thelancet.com/",
    icon: Heart,
    color: "from-rose-400 to-rose-500"
  }
];

const categories = ["All", "Breathing", "Physical", "Mindfulness", "Cognitive", "Sleep"];

export default function CopingMechanisms() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredStrategies = selectedCategory === "All" 
    ? copingStrategies 
    : copingStrategies.filter(s => s.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">Coping Mechanisms</h1>
          <p className="text-slate-500 mt-1">Science-backed strategies for mental wellness</p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="whitespace-nowrap">
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Strategies List */}
        <div className="space-y-4">
          {filteredStrategies.map((strategy, index) => (
            <motion.div
              key={strategy.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Card className="border-0 shadow-md hover:shadow-lg transition-all bg-white/80 backdrop-blur overflow-hidden">
                <div className={`h-2 bg-gradient-to-r ${strategy.color}`} />
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${strategy.color} flex items-center justify-center flex-shrink-0`}>
                      <strategy.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-800 text-lg">{strategy.title}</h3>
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {strategy.category}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {strategy.description}
                  </p>

                  <div className="bg-slate-50 rounded-lg p-4 mb-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2">How to do it:</p>
                    <ol className="space-y-2">
                      {strategy.instructions.map((instruction, i) => (
                        <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                          <span className="font-semibold text-slate-400">{i + 1}.</span>
                          <span>{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 mb-3">
                    <p className="text-xs font-semibold text-blue-900 mb-1">Scientific Evidence</p>
                    <p className="text-xs text-blue-700">{strategy.evidence}</p>
                  </div>

                  <a 
                    href={strategy.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    <span>Read research from {strategy.source}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-purple-50 to-pink-50">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <Brain className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">All Strategies Are Evidence-Based</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every technique here is backed by peer-reviewed research from reputable scientific journals. 
                    Practice regularly for best results.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}