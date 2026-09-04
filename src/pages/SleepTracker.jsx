import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { format, subDays } from 'date-fns';
import { Moon, Star, Zap, ChevronLeft, Loader2, Clock } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DISTURBANCE_OPTIONS = [
  'Stress/anxiety', 'Screen time', 'Caffeine', 'Noise', 'Uncomfortable bed',
  'Late studying', 'Too much light', 'Temperature', 'Ate late'
];

const QUALITY_LABELS = ['', 'Very Poor', 'Poor', 'Fair', 'Good', 'Excellent'];

function calcHours(bed, wake) {
  const [bH, bM] = bed.split(':').map(Number);
  const [wH, wM] = wake.split(':').map(Number);
  let b = bH * 60 + bM, w = wH * 60 + wM;
  if (w <= b) w += 1440;
  return Math.round((w - b) / 60 * 10) / 10;
}

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} onClick={() => onChange(n)} className="focus:outline-none">
          <Star className={`w-8 h-8 transition-colors ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
        </button>
      ))}
    </div>
  );
}

export default function SleepTracker() {
  const queryClient = useQueryClient();
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const [quality, setQuality] = useState(0);
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [disturbances, setDisturbances] = useState([]);
  const [notes, setNotes] = useState('');
  const [hadDreams, setHadDreams] = useState(null); // true=dreams, false=nightmares, null=none
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [recs, setRecs] = useState('');

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: sleepLogs = [] } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: () => base44.entities.SleepLog.filter({ created_by: user?.email }, '-date', 30),
    enabled: !!user
  });

  const twoWeeksAgo = format(subDays(new Date(), 14), 'yyyy-MM-dd');

  const { data: trackers = [] } = useQuery({
    queryKey: ['dailyTrackers'],
    queryFn: async () => {
      const all = await base44.entities.DailyTracker.filter({ created_by: user?.email }, '-date', 30);
      return all.filter(t => t.date >= twoWeeksAgo);
    },
    enabled: !!user
  });

  const todayLog = sleepLogs.find(l => l.date === todayStr);
  const derivedHours = calcHours(bedtime, wakeTime);

  const avgHours = sleepLogs.length
    ? (sleepLogs.reduce((s, l) => s + l.sleep_hours, 0) / sleepLogs.length).toFixed(1)
    : null;
  const avgQuality = sleepLogs.length
    ? (sleepLogs.reduce((s, l) => s + l.sleep_quality, 0) / sleepLogs.length).toFixed(1)
    : null;

  const toggleDisturbance = (d) =>
    setDisturbances(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleSave = async () => {
    if (!quality) return;
    setLoading(true);

    const hours = derivedHours;
    const avgMood = trackers.length
      ? (trackers.reduce((s, t) => s + (t.mood_score || 0), 0) / trackers.length).toFixed(1)
      : 'unknown';
    const avgStudy = trackers.length
      ? (trackers.reduce((s, t) => s + (t.study_hours || 0), 0) / trackers.length).toFixed(1)
      : 'unknown';
    const avgPressure = trackers.length
      ? (trackers.reduce((s, t) => s + (t.pressure_score || 0), 0) / trackers.length).toFixed(1)
      : 'unknown';

    let recommendations = '';
    try {
      const res = await base44.functions.invoke('generateSleepRecommendations', {
        sleep_hours: hours,
        sleep_quality: quality,
        bedtime,
        wake_time: wakeTime,
        had_dreams: hadDreams,
        disturbances,
        avg_mood: avgMood,
        avg_study: avgStudy,
        avg_pressure: avgPressure,
      });
      recommendations = res.data?.recommendations || 'Could not generate recommendations right now. Try again later.';
    } catch (e) {
      recommendations = 'Could not generate recommendations right now. Try again later.';
    }

    await base44.entities.SleepLog.create({
      date: todayStr,
      sleep_hours: hours,
      sleep_quality: quality,
      bedtime,
      wake_time: wakeTime,
      disturbances,
      recommendations
    });

    setRecs(recommendations);
    setSaved(true);
    setLoading(false);
    queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
  };

  const chartData = Array.from({ length: 14 }, (_, i) => {
    const date = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd');
    const log = sleepLogs.find(l => l.date === date);
    return {
      label: format(subDays(new Date(), 13 - i), 'MMM d'),
      hours: log?.sleep_hours ?? null,
      quality: log?.sleep_quality ?? null,
    };
  }).filter(d => d.hours !== null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950" data-preserve-bg>
      <div className="max-w-lg mx-auto px-4 py-8 pb-28">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-6">
          <button onClick={() => window.history.back()} className="p-2 rounded-full bg-white/10 text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Moon className="w-6 h-6 text-indigo-300" /> Sleep Tracker
            </h1>
            <p className="text-indigo-300 text-sm">Nightly sleep insights & hygiene tips</p>
          </div>
        </motion.div>

        {/* Averages */}
        {avgHours && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 rounded-2xl p-4 text-center">
                <p className="text-3xl font-bold text-white">{avgHours}<span className="text-lg font-normal text-indigo-300">h</span></p>
                <p className="text-xs text-indigo-300 mt-1">Avg Sleep Duration</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 text-center">
                <div className="flex justify-center gap-0.5 mb-1">
                  {Array.from({ length: Math.round(parseFloat(avgQuality)) }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-white font-semibold">{avgQuality}/5</p>
                <p className="text-xs text-indigo-300 mt-0.5">Avg Sleep Quality</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* 14-day trend */}
        {chartData.length >= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-indigo-200">14-Day Sleep Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#a5b4fc' }} interval={2} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: '#a5b4fc' }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(165,180,252,0.2)', borderRadius: 8, fontSize: 11 }}
                      labelStyle={{ color: '#c7d2fe' }}
                    />
                    <Line type="monotone" dataKey="hours" stroke="#818cf8" strokeWidth={2} dot={false} connectNulls name="Hours" />
                    <Line type="monotone" dataKey="quality" stroke="#f59e0b" strokeWidth={2} dot={false} connectNulls name="Quality/5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Log form or saved view */}
        <AnimatePresence mode="wait">
          {saved || todayLog ? (
            <motion.div key="saved" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-white/5 border-white/10 mb-4">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <span className="font-semibold text-white">
                      {saved ? "Tonight's log saved!" : "Today's sleep log"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-white/10 rounded-xl p-3 text-center">
                      <p className="text-2xl font-bold text-white">{todayLog?.sleep_hours ?? derivedHours}h</p>
                      <p className="text-xs text-indigo-300">Duration</p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3 text-center">
                      <div className="flex justify-center gap-0.5 mb-1">
                        {Array.from({ length: todayLog?.sleep_quality ?? quality }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-indigo-300">Quality</p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-white">{todayLog?.bedtime ?? bedtime}</p>
                      <p className="text-xs text-indigo-300">Bedtime</p>
                    </div>
                  </div>
                  {(recs || todayLog?.recommendations) && (
                    <div className="bg-indigo-900/50 rounded-xl p-4 border border-indigo-500/30">
                      <p className="text-xs font-semibold text-indigo-300 mb-2 uppercase tracking-wide inline-flex items-center gap-1"><WinEmoji emoji="✨" size={12} className="inline-block align-middle" /> Your Personalized Tips</p>
                      <p className="text-sm text-indigo-100 leading-relaxed whitespace-pre-line">{recs || todayLog?.recommendations}</p>
                    </div>
                  )}
                  {!todayLog && (
                    <button onClick={() => setSaved(false)} className="mt-3 text-xs text-indigo-400 underline">Edit log</button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

              {/* Sleep schedule */}
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-sm font-medium text-indigo-200 mb-1 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> When did you sleep?
                  </p>
                  <p className="text-xs text-indigo-400 mb-3">We'll calculate your hours automatically.</p>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs text-indigo-400 mb-1 block">Bedtime</label>
                      <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)}
                        className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-400" />
                    </div>
                    <div>
                      <label className="text-xs text-indigo-400 mb-1 block">Wake time</label>
                      <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
                        className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-400" />
                    </div>
                  </div>
                  <div className="bg-indigo-900/40 rounded-lg px-4 py-2 text-center">
                    <span className="text-indigo-200 text-sm">That's </span>
                    <span className="text-white font-bold text-lg">{derivedHours}h</span>
                    <span className="text-indigo-200 text-sm"> of sleep</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quality */}
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-sm font-medium text-indigo-200 mb-3">How was your sleep overall?</p>
                  <StarRating value={quality} onChange={setQuality} />
                  {quality > 0 && <p className="text-xs text-amber-300 mt-2">{QUALITY_LABELS[quality]}</p>}
                </CardContent>
              </Card>

              {/* Dreams */}
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-sm font-medium text-indigo-200 mb-3">Did you have any dreams or nightmares?</p>
                  <div className="flex gap-3">
                    {[
                      { emoji: '😴', label: 'No dreams', value: null },
                      { emoji: '✨', label: 'Pleasant dreams', value: true },
                      { emoji: '😰', label: 'Nightmares', value: false },
                    ].map(opt => (
                      <button key={String(opt.value)} onClick={() => setHadDreams(opt.value)}
                        className={`flex-1 px-2 py-2 rounded-xl text-xs font-medium border transition-all ${
                          hadDreams === opt.value
                            ? 'bg-indigo-500 border-indigo-400 text-white'
                            : 'bg-white/5 border-white/10 text-indigo-300'
                        }`}>
                        <><WinEmoji emoji={opt.emoji} size={14} className="inline-block align-middle" /> {opt.label}</>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Disturbances */}
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-sm font-medium text-indigo-200 mb-3">Any sleep disturbances? (optional)</p>
                  <div className="flex flex-wrap gap-2">
                    {DISTURBANCE_OPTIONS.map(d => (
                      <button key={d} onClick={() => toggleDisturbance(d)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                          disturbances.includes(d)
                            ? 'bg-indigo-500 border-indigo-400 text-white'
                            : 'bg-white/5 border-white/10 text-indigo-300'
                        }`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Notes */}
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-sm font-medium text-indigo-200 mb-3">Anything else about your sleep? (optional)</p>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. kept waking up, felt really rested, had a weird dream about..."
                    rows={3}
                    className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder:text-indigo-400/60 focus:outline-none focus:border-indigo-400 resize-none"
                  />
                </CardContent>
              </Card>

              <Button
                onClick={handleSave}
                disabled={!quality || loading}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white h-12 text-base font-semibold disabled:opacity-40"
              >
                {loading ? (
                  <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Generating tips...</span>
                ) : (
                  <><WinEmoji emoji="🌙" size={16} className="inline-block align-middle" /> Save & Get Sleep Tips</>
                )}
              </Button>
              <p className="text-[11px] text-indigo-400/80 text-center mt-2 leading-relaxed">
                Your tips are generated by an AI service using your sleep habits (not your notes). Your notes stay private to you.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Past logs */}
        {sleepLogs.length > 0 && (
          <div className="mt-8">
            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-3">Recent Nights</p>
            <div className="space-y-2">
              {sleepLogs.slice(0, 7).map(log => (
                <div key={log.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 border border-white/5">
                  <div>
                    <p className="text-sm text-white font-medium">{format(new Date(log.date + 'T12:00:00'), 'EEE, MMM d')}</p>
                    <p className="text-xs text-indigo-400">{log.bedtime} → {log.wake_time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">{log.sleep_hours}h</p>
                    <div className="flex gap-0.5 justify-end">
                      {Array.from({ length: log.sleep_quality }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}