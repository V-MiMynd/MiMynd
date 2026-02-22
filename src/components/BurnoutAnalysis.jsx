import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, Shield, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BurnoutAnalysis({ trackers }) {
  const recentTrackers = trackers.slice(0, 7);
  
  const calculateBurnoutRisk = () => {
    if (recentTrackers.length < 3) return { level: 'insufficient', score: 0 };
    
    let riskScore = 0;
    let factors = [];

    // Average scores
    const avgMood = recentTrackers.reduce((sum, t) => sum + (t.mood_score || 5), 0) / recentTrackers.length;
    const avgPressure = recentTrackers.reduce((sum, t) => sum + (t.pressure_score || 5), 0) / recentTrackers.length;
    const avgSleep = recentTrackers.reduce((sum, t) => sum + (t.sleep_hours || 7), 0) / recentTrackers.length;
    const avgStudy = recentTrackers.reduce((sum, t) => sum + (t.study_hours || 0), 0) / recentTrackers.length;

    // Low mood
    if (avgMood < 4) {
      riskScore += 25;
      factors.push({ text: 'Low mood average', severity: 'high' });
    } else if (avgMood < 6) {
      riskScore += 15;
      factors.push({ text: 'Moderate mood concerns', severity: 'medium' });
    }

    // High pressure
    if (avgPressure > 7) {
      riskScore += 25;
      factors.push({ text: 'High pressure levels', severity: 'high' });
    } else if (avgPressure > 5) {
      riskScore += 10;
      factors.push({ text: 'Elevated pressure', severity: 'medium' });
    }

    // Poor sleep
    if (avgSleep < 6) {
      riskScore += 20;
      factors.push({ text: 'Insufficient sleep', severity: 'high' });
    } else if (avgSleep < 7) {
      riskScore += 10;
      factors.push({ text: 'Suboptimal sleep', severity: 'medium' });
    }

    // Overworking
    if (avgStudy > 10) {
      riskScore += 15;
      factors.push({ text: 'Excessive study hours', severity: 'high' });
    } else if (avgStudy > 8) {
      riskScore += 8;
      factors.push({ text: 'High study load', severity: 'medium' });
    }

    // Low social energy
    const lowEnergyCount = recentTrackers.filter(t => 
      t.social_energy === 'very_low' || t.social_energy === 'low'
    ).length;
    if (lowEnergyCount >= recentTrackers.length * 0.6) {
      riskScore += 15;
      factors.push({ text: 'Consistently low social energy', severity: 'high' });
    }

    // Physical symptoms
    const symptomsCount = recentTrackers.filter(t => 
      t.physical_symptoms && t.physical_symptoms.length > 2
    ).length;
    if (symptomsCount >= recentTrackers.length * 0.5) {
      riskScore += 15;
      factors.push({ text: 'Frequent physical symptoms', severity: 'high' });
    }

    let level = 'low';
    if (riskScore >= 60) level = 'high';
    else if (riskScore >= 35) level = 'moderate';

    return { level, score: Math.min(riskScore, 100), factors };
  };

  const { level, score, factors } = calculateBurnoutRisk();

  const riskConfig = {
    low: {
      color: 'from-emerald-400 to-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      icon: Shield,
      title: 'Low Burnout Risk',
      message: 'You\'re managing well! Keep up your healthy habits.'
    },
    moderate: {
      color: 'from-amber-400 to-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      icon: Activity,
      title: 'Moderate Burnout Risk',
      message: 'Some warning signs detected. Consider implementing more self-care.'
    },
    high: {
      color: 'from-red-400 to-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      icon: AlertTriangle,
      title: 'High Burnout Risk',
      message: 'Multiple risk factors present. Please prioritize rest and consider reaching out for support.'
    },
    insufficient: {
      color: 'from-slate-400 to-slate-500',
      bgColor: 'bg-slate-50',
      textColor: 'text-slate-700',
      icon: TrendingUp,
      title: 'Insufficient Data',
      message: 'Track for at least 3 days to see your burnout risk assessment.'
    }
  };

  const config = riskConfig[level];
  const Icon = config.icon;

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className={`border-0 shadow-lg overflow-hidden`}>
          <div className={`h-3 bg-gradient-to-r ${config.color}`} />
          <CardContent className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.color} flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{config.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{config.message}</p>
                {level !== 'insufficient' && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-slate-500">Risk Score</span>
                      <span className={`font-semibold ${config.textColor}`}>{score}/100</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full bg-gradient-to-r ${config.color}`}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {factors && factors.length > 0 && (
              <div className={`${config.bgColor} rounded-xl p-4`}>
                <p className="text-xs font-semibold text-slate-700 mb-2">Contributing Factors:</p>
                <div className="space-y-2">
                  {factors.map((factor, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        factor.severity === 'high' ? 'bg-red-500' : 'bg-amber-500'
                      }`} />
                      <span className="text-sm text-slate-700">{factor.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}