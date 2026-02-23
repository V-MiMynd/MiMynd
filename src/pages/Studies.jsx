import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen, Award } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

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
    color: "from-rose-400 to-pink-500"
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
  }
];

const categories = ["All", "Exercise", "Sleep", "Social", "Mindfulness"];

export default function Studies() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const queryClient = useQueryClient();

  const filteredStudies = selectedCategory === "All" 
    ? studies 
    : studies.filter(s => s.category === selectedCategory);

  const logStudyRead = useMutation({
    mutationFn: async (studyId) => {
      await base44.entities.ActivityLog.create({
        activity_type: 'study_read',
        points_earned: 5,
        reference_id: studyId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    }
  });

  const handleStudyClick = (studyId) => {
    logStudyRead.mutate(studyId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50/30 to-purple-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">Research For Real Life</h1>
          <p className="text-slate-500 mt-1">Science-backed insights, teenager-friendly</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </motion.div>

        <div className="space-y-4">
          {filteredStudies.map((study, index) => (
            <motion.div
              key={study.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <a 
                href={study.url} 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={() => handleStudyClick(study.id)}
                className="block"
              >
                <Card className={`border-0 shadow-md hover:shadow-xl transition-all bg-gradient-to-br ${study.color} cursor-pointer overflow-hidden`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <Badge variant="secondary" className="bg-white/30 text-white text-xs mb-2 backdrop-blur">
                          {study.category}
                        </Badge>
                        <h3 className="font-bold text-white text-lg leading-tight">{study.title}</h3>
                      </div>
                      <ExternalLink className="w-4 h-4 text-white/70 flex-shrink-0" />
                    </div>

                    <ul className="space-y-2 mb-4">
                      {study.bullets.map((bullet, i) => (
                        <li key={i} className="text-sm text-white/90 flex items-start gap-2">
                          <span className="text-white/70 flex-shrink-0">•</span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 mb-3">
                      <p className="text-xs font-semibold text-white/80 mb-1">💡 Real Talk:</p>
                      <p className="text-sm text-white/90 leading-relaxed">
                        {study.impact}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Source: {study.source}</span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        +5 pts
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </a>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">Why This Matters</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every study here is peer-reviewed research that proves these strategies actually work for teens and young adults. 
                    Knowledge is power - especially when it comes to your mental health.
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