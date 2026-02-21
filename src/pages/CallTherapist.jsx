import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, 
  Clock, 
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Video,
  User
} from 'lucide-react';

const therapists = [
  {
    id: 1,
    name: "Dr. Sarah Johnson",
    specialties: ["Anxiety", "Depression", "Academic Stress"],
    availability: "Mon-Fri 9am-5pm",
    rate: "$80/session",
    type: "Licensed Psychologist",
    languages: ["English", "Spanish"]
  },
  {
    id: 2,
    name: "Dr. Michael Chen",
    specialties: ["Relationship Issues", "Life Transitions", "Self-esteem"],
    availability: "Tue-Sat 10am-6pm",
    rate: "$75/session",
    type: "Licensed Therapist",
    languages: ["English", "Mandarin"]
  },
  {
    id: 3,
    name: "Dr. Emily Rodriguez",
    specialties: ["ADHD", "Trauma", "Grief"],
    availability: "Mon-Thu 11am-7pm",
    rate: "$85/session",
    type: "Licensed Clinical Social Worker",
    languages: ["English"]
  },
];

const crisisLines = [
  {
    name: "988 Suicide & Crisis Lifeline",
    number: "988",
    description: "24/7 support for mental health crises",
    type: "crisis"
  },
  {
    name: "Crisis Text Line",
    number: "Text HOME to 741741",
    description: "Text-based crisis support",
    type: "crisis"
  },
];

export default function CallTherapist() {
  const [selectedTherapist, setSelectedTherapist] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-blue-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">Call a Therapist</h1>
          <p className="text-slate-500 mt-1">Professional support when you need it</p>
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
                In Crisis? Call Now
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-700 mb-3">
                If you're in immediate danger or crisis, these lines are available 24/7.
              </p>
              <div className="space-y-2">
                {crisisLines.map((line) => (
                  <a 
                    key={line.name}
                    href={`tel:${line.number.replace(/\D/g, '')}`}
                    className="flex items-center justify-between p-3 bg-white rounded-xl hover:shadow-md transition-all"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{line.name}</p>
                      <p className="text-xs text-slate-500">{line.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-red-600">
                      <Phone className="w-4 h-4" />
                      <span className="font-semibold text-sm">{line.number}</span>
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Available Therapists */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Available Therapists</h2>
          <div className="space-y-3">
            {therapists.map((therapist, index) => (
              <motion.div
                key={therapist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
              >
                <Card className="border-0 shadow-md hover:shadow-lg transition-all bg-white/80 backdrop-blur">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800">{therapist.name}</h3>
                        <p className="text-xs text-slate-500">{therapist.type}</p>
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {therapist.specialties.map((spec) => (
                            <Badge key={spec} variant="secondary" className="text-xs bg-emerald-50 text-emerald-700">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {therapist.availability}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <DollarSign className="w-4 h-4 text-slate-400" />
                        {therapist.rate}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-slate-400" />
                        {therapist.languages.join(", ")}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                        <Phone className="w-4 h-4 mr-2" />
                        Call Now
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-emerald-50">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">All Therapists Are Verified</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every therapist on our platform is licensed, background-checked, and specializes in working with students. 
                    Your first consultation is always free.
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