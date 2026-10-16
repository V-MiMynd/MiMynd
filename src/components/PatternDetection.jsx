import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, CartesianGrid } from 'recharts';
import { format, parseISO, differenceInDays } from 'date-fns';
import { TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';

export default function PatternDetection({ trackers }) {
  // Use only entries from the past 3 calendar days
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);
  const sortedTrackers = [...trackers]
    .filter(t => new Date(t.date + 'T00:00:00') >= threeDaysAgo)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Mood vs Sleep
  const moodVsSleep = sortedTrackers.map(t => ({
    date: format(parseISO(t.date), 'MMM d'),
    mood: t.mood_score,
    sleep: t.sleep_hours,
  }));

  // Mood vs Workload (study hours)
  const moodVsWorkload = sortedTrackers.map(t => ({
    workload: t.study_hours || 0,
    mood: t.mood_score,
    date: format(parseISO(t.date), 'MMM d'),
  }));

  // Detect stress spikes (pressure > 7)
  const stressSpikes = sortedTrackers
    .filter(t => t.pressure_score >= 7)
    .map(t => ({
      date: format(parseISO(t.date), 'MMM d'),
      pressure: t.pressure_score,
      deadlines: t.deadlines?.length || 0,
    }));

  // Calculate correlation between sleep and mood
  const calculateCorrelation = () => {
    if (sortedTrackers.length < 3) return null;
    const validData = sortedTrackers.filter(t => t.sleep_hours && t.mood_score);
    if (validData.length < 3) return null;

    const avgSleep = validData.reduce((sum, t) => sum + t.sleep_hours, 0) / validData.length;
    const avgMood = validData.reduce((sum, t) => sum + t.mood_score, 0) / validData.length;

    let numerator = 0;
    let denomSleep = 0;
    let denomMood = 0;

    validData.forEach(t => {
      const sleepDiff = t.sleep_hours - avgSleep;
      const moodDiff = t.mood_score - avgMood;
      numerator += sleepDiff * moodDiff;
      denomSleep += sleepDiff * sleepDiff;
      denomMood += moodDiff * moodDiff;
    });

    const correlation = numerator / Math.sqrt(denomSleep * denomMood);
    return correlation;
  };

  const sleepMoodCorrelation = calculateCorrelation();

  // Recovery analysis after high stress
  const analyzeRecovery = () => {
    const highStressDays = sortedTrackers
      .map((t, i) => ({ ...t, index: i }))
      .filter(t => t.pressure_score >= 8);

    if (highStressDays.length === 0) return null;

    const recoveryTimes = highStressDays.map(stressDay => {
      const followingDays = sortedTrackers.slice(stressDay.index + 1, stressDay.index + 4);
      const recoveryDay = followingDays.findIndex(d => d.mood_score >= 6 && d.pressure_score <= 5);
      return recoveryDay >= 0 ? recoveryDay + 1 : null;
    }).filter(r => r !== null);

    if (recoveryTimes.length === 0) return null;
    const avgRecovery = recoveryTimes.reduce((a, b) => a + b, 0) / recoveryTimes.length;
    return Math.round(avgRecovery);
  };

  const recoveryTime = analyzeRecovery();

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-slate-100">
          {payload.map((p, i) => (
            <p key={i} className="text-sm">
              <span className="font-medium">{p.name}:</span> {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (sortedTrackers.length < 3) {
    return (
      <Card className="border-0 shadow-sm bg-slate-50">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600">Not enough data — log at least 3 days in the past 3 days to see pattern analysis.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mood vs Sleep Graph */}
      <Card className="border-0 shadow-md bg-white/80">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700">Mood vs Sleep Pattern</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodVsSleep}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="mood" stroke="#6366f1" strokeWidth={2} name="Mood" />
                <Line type="monotone" dataKey="sleep" stroke="#10b981" strokeWidth={2} name="Sleep hrs" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {sleepMoodCorrelation !== null && (
            <div className="mt-3 p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2">
                {sleepMoodCorrelation > 0.3 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                ) : sleepMoodCorrelation < -0.3 ? (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                ) : (
                  <Minus className="w-4 h-4 text-slate-400" />
                )}
                <p className="text-xs text-slate-600">
                  {sleepMoodCorrelation > 0.5 
                    ? "Strong positive correlation - More sleep = Better mood"
                    : sleepMoodCorrelation > 0.3
                    ? "Moderate positive correlation - Sleep impacts your mood"
                    : sleepMoodCorrelation < -0.3
                    ? "Negative correlation detected - Unusual pattern"
                    : "Weak correlation - Other factors may be more influential"}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mood vs Workload Scatter */}
      <Card className="border-0 shadow-md bg-white/80">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700">Mood vs Study Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 16, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="workload"
                  type="number"
                  name="Study hrs"
                  domain={[0, 'auto']}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: 'Study Hours', position: 'insideBottom', offset: -12, fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis
                  dataKey="mood"
                  type="number"
                  name="Mood"
                  domain={[0, 10]}
                  ticks={[2, 4, 6, 8, 10]}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: 'Mood', angle: -90, position: 'insideLeft', offset: 12, fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-slate-100 text-xs">
                        <p className="font-semibold text-slate-700 mb-1">{d.date}</p>
                        <p className="text-slate-600">Study: <strong>{d.workload}h</strong></p>
                        <p className="text-slate-600">Mood: <strong>{d.mood}/10</strong></p>
                      </div>
                    );
                  }}
                />
                <Scatter data={moodVsWorkload} fill="#f59e0b" fillOpacity={0.8} stroke="#d97706" strokeWidth={1} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-900">
              {moodVsWorkload.some(d => d.workload > 8 && d.mood < 5)
                ? <span className="inline-flex items-center gap-1"><WinEmoji emoji="⚠️" size={12} className="inline-block align-middle" /> High study hours appear to impact your mood negatively</span>
                : "Study load seems manageable for your wellbeing"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Stress Spikes */}
      {stressSpikes.length > 0 && (
        <Card className="border-0 shadow-md bg-white/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">Stress Spikes Detected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stressSpikes.map((spike, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{spike.date}</p>
                    <p className="text-xs text-slate-500">
                      {spike.deadlines > 0 ? `${spike.deadlines} deadline(s) due` : 'High pressure day'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-red-600">{spike.pressure}/10</p>
                    <p className="text-xs text-red-500">Pressure</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recovery Time */}
      {recoveryTime !== null && (
        <Card className="border-0 shadow-md bg-white/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">Recovery Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg">
              <p className="text-3xl font-bold text-violet-600 mb-1">{recoveryTime}</p>
              <p className="text-sm text-slate-600">
                day{recoveryTime !== 1 ? 's' : ''} average recovery time after high stress
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {recoveryTime <= 2 
                  ? "✓ Good recovery resilience" 
                  : "Consider implementing more recovery strategies"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}