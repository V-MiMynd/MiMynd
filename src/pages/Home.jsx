import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from "@/components/ui/card";
import { 
  BookOpen, 
  Phone, 
  MessageSquare, 
  Heart,
  Brain,
  TrendingUp,
  Sparkles
} from 'lucide-react';

const quickActions = [
  {
    title: "Track Your Day",
    description: "Log mood, sleep, and wellness",
    icon: Heart,
    page: "Feelings",
    color: "from-rose-400 to-rose-500",
    gradient: "from-rose-50 to-pink-50"
  },
  {
    title: "Research & Studies",
    description: "Evidence-based mental health insights",
    icon: BookOpen,
    page: "Studies",
    color: "from-blue-400 to-blue-500",
    gradient: "from-blue-50 to-indigo-50"
  },
  {
    title: "Coping Strategies",
    description: "Science-backed techniques",
    icon: Brain,
    page: "CopingMechanisms",
    color: "from-purple-400 to-purple-500",
    gradient: "from-purple-50 to-violet-50"
  },
  {
    title: "Call a Therapist",
    description: "Professional phone support",
    icon: Phone,
    page: "CallTherapist",
    color: "from-emerald-400 to-emerald-500",
    gradient: "from-emerald-50 to-teal-50"
  },
  {
    title: "Text Support",
    description: "Message therapists & volunteers",
    icon: MessageSquare,
    page: "TextTherapist",
    color: "from-violet-400 to-violet-500",
    gradient: "from-violet-50 to-purple-50"
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sage-400 to-sage-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Sage</h1>
              <p className="text-sm text-slate-500">Your mental wellness companion</p>
            </div>
          </div>
        </motion.div>

        {/* Welcome Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-sage-500 to-sage-700">
            <CardContent className="p-6 text-white">
              <h2 className="text-xl font-semibold mb-2">Welcome back!</h2>
              <p className="text-sage-100 leading-relaxed">
                Every step towards understanding your mental health matters. 
                We're here to support you with evidence-based tools and professional care.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions Grid */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-700 px-1">What would you like to do?</h2>
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Link to={createPageUrl(action.page)}>
                <Card className={`border-0 shadow-md hover:shadow-xl transition-all bg-gradient-to-br ${action.gradient} cursor-pointer group`}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                        <action.icon className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800 text-lg mb-1">
                          {action.title}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {action.description}
                        </p>
                      </div>
                      <TrendingUp className="w-5 h-5 text-slate-300 group-hover:text-slate-400 transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Crisis Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-red-50 to-rose-50">
            <CardContent className="p-5">
              <h3 className="font-semibold text-red-800 mb-2 text-sm">In Crisis?</h3>
              <p className="text-xs text-red-700 mb-3">
                If you're in immediate danger or experiencing a mental health emergency:
              </p>
              <div className="space-y-2">
                <a 
                  href="tel:988" 
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-sm font-medium text-slate-800">988 Suicide & Crisis Lifeline</span>
                  <Phone className="w-4 h-4 text-red-600" />
                </a>
                <a 
                  href="sms:741741?body=HOME" 
                  className="flex items-center justify-between p-2 bg-white rounded-lg hover:shadow-md transition-all"
                >
                  <span className="text-sm font-medium text-slate-800">Text HOME to 741741</span>
                  <MessageSquare className="w-4 h-4 text-red-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}