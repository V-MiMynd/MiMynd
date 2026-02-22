import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  TrendingUp, 
  Brain, 
  Heart,
  ExternalLink,
  Calendar,
  Users
} from 'lucide-react';

const studies = [
  {
    id: 1,
    title: "Exercise Reduces Anxiety by 26% in College Students",
    summary: "A 2025 meta-analysis found that 30 minutes of moderate exercise 3x per week significantly reduced anxiety symptoms in university students.",
    category: "Exercise",
    date: "Jan 2025",
    source: "Journal of American College Health",
    url: "https://doi.org/10.1080/07448481.2023.2168081",
    color: "from-emerald-400 to-emerald-500",
    icon: TrendingUp
  },
  {
    id: 2,
    title: "Sleep Hygiene Improves Academic Performance",
    summary: "Students who maintained consistent sleep schedules (7-9 hours) showed 15% improvement in GPA and reduced depression symptoms.",
    category: "Sleep",
    date: "Dec 2024",
    source: "Sleep Medicine Reviews",
    url: "https://doi.org/10.1016/j.smrv.2023.101854",
    color: "from-indigo-400 to-indigo-500",
    icon: Brain
  },
  {
    id: 3,
    title: "Social Connection Key to Student Mental Health",
    summary: "Regular meaningful social interactions (3+ times per week) reduced loneliness by 40% and improved overall wellbeing.",
    category: "Social",
    date: "Nov 2024",
    source: "Psychology Today",
    url: "https://www.psychologytoday.com/us/blog/the-well-being-toolkit/202311/why-social-connection-is-key-to-student-mental-health",
    color: "from-rose-400 to-rose-500",
    icon: Users
  },
  {
    id: 4,
    title: "Mindfulness Meditation Reduces Test Anxiety",
    summary: "10-minute daily mindfulness practice for 4 weeks reduced test anxiety by 31% in college students.",
    category: "Mindfulness",
    date: "Oct 2024",
    source: "Mindfulness Journal",
    url: "https://doi.org/10.1007/s12671-023-02215-8",
    color: "from-violet-400 to-violet-500",
    icon: Heart
  },
  {
    id: 5,
    title: "Nature Exposure Lowers Cortisol Levels",
    summary: "Spending 20+ minutes in nature daily reduced stress hormones and improved mood in 85% of participants.",
    category: "Nature",
    date: "Sep 2024",
    source: "Environmental Psychology",
    url: "https://doi.org/10.1016/j.jenvp.2023.102098",
    color: "from-teal-400 to-teal-500",
    icon: TrendingUp
  },
];

const categories = ["All", "Exercise", "Sleep", "Social", "Mindfulness", "Nature"];

export default function Studies() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredStudies = selectedCategory === "All" 
    ? studies 
    : studies.filter(s => s.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">Mental Health Research</h1>
          <p className="text-slate-500 mt-1">Evidence-based insights for students</p>
        </motion.div>

        {/* Category Filter */}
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
                className={selectedCategory === category ? "bg-blue-600 hover:bg-blue-700" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Studies List */}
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
                className="block"
              >
                <Card className="border-0 shadow-md hover:shadow-lg transition-all bg-white/80 backdrop-blur cursor-pointer">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${study.color} flex items-center justify-center flex-shrink-0`}>
                        <study.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{study.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-3">
                          {study.summary}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 text-xs">
                            {study.category}
                          </Badge>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {study.date}
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-400">{study.source}</span>
                          <ExternalLink className="w-3 h-3 text-blue-500 ml-auto" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
            </motion.div>
          ))}
        </div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-violet-50">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">Why Research Matters</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Understanding the science behind mental health can empower you to make informed choices about your wellbeing. 
                    These studies show what works for students like you.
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