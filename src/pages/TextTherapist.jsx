import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Clock, 
  Heart,
  UserCheck,
  Zap,
  Shield,
  CheckCircle
} from 'lucide-react';

const therapists = [
  {
    id: 1,
    name: "Licensed Therapist",
    type: "professional",
    responseTime: "Within 4 hours",
    availability: "24/7",
    specialties: ["All mental health concerns"],
    price: "$60/week",
    icon: UserCheck,
    color: "from-blue-500 to-blue-600"
  },
  {
    id: 2,
    name: "Peer Volunteer",
    type: "volunteer",
    responseTime: "Within 1 hour",
    availability: "8am-10pm daily",
    specialties: ["Student life", "Stress", "Listening"],
    price: "Free",
    icon: Heart,
    color: "from-rose-500 to-rose-600"
  },
];

const features = [
  {
    icon: Shield,
    title: "Confidential & Secure",
    description: "End-to-end encrypted messaging"
  },
  {
    icon: Zap,
    title: "Quick Response",
    description: "Get support when you need it"
  },
  {
    icon: CheckCircle,
    title: "Verified Professionals",
    description: "Licensed therapists & trained volunteers"
  },
];

export default function TextTherapist() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-rose-50/20">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-800">Text a Therapist</h1>
          <p className="text-slate-500 mt-1">Get support through secure messaging</p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="grid grid-cols-3 gap-3">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-sm bg-white/80">
                <CardContent className="p-3 text-center">
                  <feature.icon className="w-6 h-6 text-violet-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-800">{feature.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Therapist Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Choose Your Support</h2>
          <div className="space-y-4">
            {therapists.map((therapist, index) => (
              <motion.div
                key={therapist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all bg-white/80 backdrop-blur overflow-hidden">
                  <div className={`h-2 bg-gradient-to-r ${therapist.color}`} />
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${therapist.color} flex items-center justify-center flex-shrink-0`}>
                        <therapist.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800 text-lg">{therapist.name}</h3>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {therapist.specialties.map((spec) => (
                            <Badge key={spec} variant="secondary" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-800">{therapist.price}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <div>
                          <p className="font-medium">Response Time</p>
                          <p className="text-xs text-slate-500">{therapist.responseTime}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                        <div>
                          <p className="font-medium">Available</p>
                          <p className="text-xs text-slate-500">{therapist.availability}</p>
                        </div>
                      </div>
                    </div>

                    <Link 
                      to={createPageUrl(therapist.type === 'professional' ? 'LicensedTherapist' : 'PeerVolunteer')}
                    >
                      <Button className={`w-full bg-gradient-to-r ${therapist.color} hover:opacity-90`}>
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Start Conversation
                      </Button>
                    </Link>

                    {therapist.type === 'professional' && (
                      <p className="text-xs text-slate-500 mt-2 text-center">
                        First 3 days free trial
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-slate-800">How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-violet-200 flex items-center justify-center flex-shrink-0 text-xs font-bold text-violet-700">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Choose your support type</p>
                    <p className="text-xs text-slate-600">Licensed therapist or peer volunteer</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-violet-200 flex items-center justify-center flex-shrink-0 text-xs font-bold text-violet-700">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Send your first message</p>
                    <p className="text-xs text-slate-600">Share what's on your mind anytime</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-violet-200 flex items-center justify-center flex-shrink-0 text-xs font-bold text-violet-700">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Get support & guidance</p>
                    <p className="text-xs text-slate-600">Ongoing conversations at your pace</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}