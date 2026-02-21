import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Phone, 
  ExternalLink, 
  Heart, 
  Brain, 
  Moon, 
  Dumbbell,
  Book,
  Users,
  AlertCircle,
  ChevronRight
} from 'lucide-react';

const crisisResources = [
  {
    name: "988 Suicide & Crisis Lifeline",
    description: "24/7 support for mental health crises",
    phone: "988",
    type: "crisis"
  },
  {
    name: "Crisis Text Line",
    description: "Text HOME to 741741",
    phone: "741741",
    type: "crisis"
  },
];

const wellnessTopics = [
  {
    title: "Managing Stress",
    description: "Techniques for academic and life stress",
    icon: Brain,
    color: "from-blue-400 to-blue-500",
    tips: [
      "Practice deep breathing for 5 minutes",
      "Break tasks into smaller pieces",
      "Take regular study breaks",
      "Connect with friends or family"
    ]
  },
  {
    title: "Better Sleep",
    description: "Improve your sleep quality",
    icon: Moon,
    color: "from-indigo-400 to-indigo-500",
    tips: [
      "Keep a consistent sleep schedule",
      "Limit screens 1 hour before bed",
      "Create a relaxing bedtime routine",
      "Keep your room cool and dark"
    ]
  },
  {
    title: "Physical Wellness",
    description: "Move your body, feel better",
    icon: Dumbbell,
    color: "from-emerald-400 to-emerald-500",
    tips: [
      "Start with 10-minute walks",
      "Try campus fitness classes",
      "Stretch between study sessions",
      "Dance to your favorite music"
    ]
  },
  {
    title: "Social Connection",
    description: "Building meaningful relationships",
    icon: Users,
    color: "from-rose-400 to-rose-500",
    tips: [
      "Join a club or organization",
      "Schedule regular friend time",
      "Reach out to classmates",
      "Volunteer in your community"
    ]
  },
];

const selfCarePractices = [
  "Take a mindful walk in nature",
  "Practice gratitude journaling",
  "Listen to calming music",
  "Try a guided meditation",
  "Call someone you love",
  "Take a relaxing bath or shower",
  "Read something enjoyable",
  "Create art or do something creative",
];

export default function Resources() {
  const [expandedTopic, setExpandedTopic] = React.useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-rose-50/30 to-sage-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Resources</h1>
          <p className="text-slate-500 mt-1">Tools and support for your wellbeing</p>
        </motion.div>

        {/* Crisis Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-lg bg-gradient-to-r from-red-50 to-rose-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Need Immediate Support?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-700 mb-4">
                If you're in crisis or need to talk to someone right now, help is available 24/7.
              </p>
              <div className="space-y-2">
                {crisisResources.map((resource) => (
                  <a 
                    key={resource.name}
                    href={`tel:${resource.phone}`}
                    className="flex items-center justify-between p-3 bg-white rounded-xl hover:shadow-md transition-all"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{resource.name}</p>
                      <p className="text-xs text-slate-500">{resource.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-red-600">
                      <Phone className="w-4 h-4" />
                      <span className="font-semibold">{resource.phone}</span>
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Wellness Topics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Wellness Topics</h2>
          <div className="space-y-3">
            {wellnessTopics.map((topic, index) => (
              <motion.div
                key={topic.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
              >
                <Card 
                  className={`border-0 shadow-sm bg-white/80 cursor-pointer hover:shadow-md transition-all ${
                    expandedTopic === topic.title ? 'ring-2 ring-sage-400' : ''
                  }`}
                  onClick={() => setExpandedTopic(expandedTopic === topic.title ? null : topic.title)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${topic.color} flex items-center justify-center`}>
                        <topic.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800">{topic.title}</h3>
                        <p className="text-xs text-slate-500">{topic.description}</p>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-slate-300 transition-transform ${
                        expandedTopic === topic.title ? 'rotate-90' : ''
                      }`} />
                    </div>
                    
                    {expandedTopic === topic.title && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-slate-100"
                      >
                        <p className="text-sm font-medium text-slate-600 mb-2">Quick Tips:</p>
                        <ul className="space-y-2">
                          {topic.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                              <Heart className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Self-Care Ideas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-r from-sage-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-sage-600" />
                Self-Care Ideas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {selfCarePractices.map((practice, index) => (
                  <div 
                    key={index}
                    className="p-3 bg-white/80 rounded-xl text-sm text-slate-600"
                  >
                    {practice}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center"
        >
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            This app provides general wellness support and is not a substitute for professional mental health care. 
            If you're experiencing a mental health emergency, please contact a crisis helpline or seek professional help.
          </p>
        </motion.div>
      </div>
    </div>
  );
}