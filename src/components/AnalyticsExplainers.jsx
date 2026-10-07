import { useMemo } from 'react';
import { subDays } from 'date-fns';
import { calcBurnoutScore, getBurnoutWeather } from '@/utils/trackerUtils';
import { buildWeeklyRhythm, WEEKLY_RHYTHM_MEANING } from '@/lib/weeklyRhythm';
import WinEmoji from '@/components/WinEmoji';

// Small shared card that renders "what this chart shows" + "what your data says".
function Box({ meaning, dataSays }) {
  if (!meaning && !dataSays) return null;
  return (
    <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 space-y-1.5 shadow-sm">
      {meaning && (
        <p className="leading-relaxed flex gap-1.5">
          <WinEmoji emoji="🧾" size={14} className="inline-block align-middle flex-shrink-0 mt-0.5" />
          <span><span className="font-semibold text-slate-700">What this chart shows: </span>{meaning}</span>
        </p>
      )}
      {dataSays && (
        <p className="leading-relaxed flex gap-1.5">
          <WinEmoji emoji="🔍" size={14} className="inline-block align-middle flex-shrink-0 mt-0.5" />
          <span><span className="font-semibold text-slate-700">What your data says: </span>{dataSays}</span>
        </p>
      )}
    </div>
  );
}

// Mirrors RecoveryScore's internal wellness formula (mood 40 / sleep 35 / low-pressure 25).
function calcWellness(t) {
  const mood = (t.mood_score ?? 5) / 10;
  const sleep = Math.min((t.sleep_hours ?? 6) / 9, 1);
  const pressure = 1 - (t.pressure_score ?? 5) / 10;
  return {
    score: Math.round((mood * 0.4 + sleep * 0.35 + pressure * 0.25) * 100),
    moodPart: mood * 0.4 * 100,
    sleepPart: sleep * 0.35 * 100,
    pressurePart: pressure * 0.25 * 100,
  };
}

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const den = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0) * ys.reduce((s, y) => s + (y - my) ** 2, 0));
  return den === 0 ? 0 : num / den;
}

function lastNDays(trackers, n) {
  const c = subDays(new Date(), n);
  c.setHours(0, 0, 0, 0);
  return trackers.filter(t => t.date && new Date(t.date + 'T00:00:00') >= c);
}

function recentThreeDaysSorted(trackers) {
  const c = new Date();
  c.setDate(c.getDate() - 3);
  c.setHours(0, 0, 0, 0);
  return [...trackers]
    .filter(t => t.date && new Date(t.date + 'T00:00:00') >= c)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function RecoveryScoreExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const thisWeek = lastNDays(trackers, 7);
    if (!thisWeek.length) return "Not enough data — log your daily tracker for the past 7 days to see your score.";
    const parts = thisWeek.map(calcWellness);
    const cur = Math.round(parts.reduce((s, p) => s + p.score, 0) / thisWeek.length);
    const label = cur >= 75 ? 'Thriving' : cur >= 55 ? 'Recovering' : cur >= 35 ? 'Holding On' : 'Struggling';
    const lastWeek = trackers.filter(t => {
      const c14 = subDays(new Date(), 14); c14.setHours(0, 0, 0, 0);
      const c7 = subDays(new Date(), 7); c7.setHours(0, 0, 0, 0);
      const d = new Date(t.date + 'T00:00:00');
      return t.date && d >= c14 && d < c7;
    });
    const prev = lastWeek.length
      ? Math.round(lastWeek.map(calcWellness).reduce((s, p) => s + p.score, 0) / lastWeek.length)
      : null;
    const contribs = [
      ['mood', parts.reduce((s, p) => s + p.moodPart, 0) / thisWeek.length],
      ['sleep', parts.reduce((s, p) => s + p.sleepPart, 0) / thisWeek.length],
      ['low stress', parts.reduce((s, p) => s + p.pressurePart, 0) / thisWeek.length],
    ].sort((a, b) => b[1] - a[1]);
    const trendText = prev === null
      ? " First tracked week — no comparison yet."
      : (cur > prev ? ` Up ${cur - prev} from last week's ${prev}.`
         : cur < prev ? ` Down ${prev - cur} from last week's ${prev}.`
         : ` Steady vs last week's ${prev}.`);
    return `You're at ${cur}/100 ("${label}"); ${contribs[0][0]} is doing the heaviest lifting right now.${trendText}`;
  }, [trackers]);
  return (
    <Box
      meaning="Combines the past 7 days of your daily tracker into one 0–100 wellness score: mood (40%) + sleep (35%) + low pressure (25%). 75+ Thriving, 55–74 Recovering, 35–54 Holding On, below 35 Struggling. Compared to last week so you can see your direction."
      dataSays={dataSays}
    />
  );
}

export function WeeklyReflectionExplainer({ trackers = [], journals = [] }) {
  const dataSays = useMemo(() => {
    const wk = lastNDays(trackers, 7);
    if (!wk.length) return "No daily tracker entries this week yet — log one to start your reflection.";
    const mood = (wk.reduce((s, t) => s + (t.mood_score ?? 5), 0) / wk.length).toFixed(1);
    const sleep = (wk.reduce((s, t) => s + (t.sleep_hours ?? 6), 0) / wk.length).toFixed(1);
    const pressure = (wk.reduce((s, t) => s + (t.pressure_score ?? 5), 0) / wk.length).toFixed(1);
    const study = (wk.reduce((s, t) => s + (t.study_hours ?? 0), 0) / wk.length).toFixed(1);
    const c7 = subDays(new Date(), 7); c7.setHours(0, 0, 0, 0);
    const journalCount = journals.filter(j => j.created_date && new Date(j.created_date) >= c7).length;
    const bits = [];
    if (parseFloat(mood) >= 7) bits.push('mood has been strong');
    else if (parseFloat(mood) >= 5) bits.push('mood has been fairly steady');
    else bits.push('mood has been a bit low');
    if (parseFloat(sleep) < 6.5) bits.push('sleep has been short');
    else if (parseFloat(sleep) >= 8) bits.push('sleep has been solid');
    if (parseFloat(pressure) >= 7) bits.push('pressure has run high');
    else if (parseFloat(pressure) < 5) bits.push('pressure has stayed manageable');
    return `In the past 7 days you averaged ${mood}/10 mood, ${sleep}h sleep, ${pressure}/10 pressure, ${study}h study${journalCount ? `, ${journalCount} journal entr${journalCount > 1 ? 'ies' : 'y'}` : ''} — so your ${bits.join(', ')}.`;
  }, [trackers, journals]);
  return (
    <Box
      meaning="An everyday-language summary built from your last 7 days of tracker + journal data. Each line references your actual averages for mood, sleep, pressure, study and journaling."
      dataSays={dataSays}
    />
  );
}

export function AcademicPressureMapExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const days = lastNDays(trackers, 21);
    if (days.length < 3) return "Need at least 3 tracker entries in the past 21 days to map pressure.";
    const avgPressure = days.reduce((s, t) => s + (t.pressure_score ?? 0), 0) / days.length;
    const avgSleep = days.reduce((s, t) => s + (t.sleep_hours ?? 0), 0) / days.length;
    const peakDays = days.filter(t => (t.pressure_score ?? 0) >= 8);
    const high = days.filter(t => (t.pressure_score ?? 0) >= 7);
    const low = days.filter(t => (t.pressure_score ?? 0) <= 4);
    let linkText = '';
    if (high.length >= 2 && low.length >= 2) {
      const hs = high.reduce((s, t) => s + (t.sleep_hours ?? 0), 0) / high.length;
      const ls = low.reduce((s, t) => s + (t.sleep_hours ?? 0), 0) / low.length;
      if (hs < ls - 0.7) linkText = ` On high-stress days you slept about ${(ls - hs).toFixed(1)}h less than on calm days.`;
    }
    return `Across ${days.length} logged days in the last 21, your average stress was ${avgPressure.toFixed(1)}/10 and average sleep was ${avgSleep.toFixed(1)}h. You had ${peakDays.length} peak-stress day${peakDays.length === 1 ? '' : 's'} (pressure 8+).${linkText}`;
  }, [trackers]);
  return (
    <Box
      meaning="Plots stress (orange) and mood (blue) day-by-day across the past 21 days so you can see whether they move together or apart. The dashed line marks the high-stress zone (7+/10). The chip flags any academic event detected from your deadlines."
      dataSays={dataSays}
    />
  );
}

export function BurnoutAnalysisExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const recent = recentThreeDaysSorted(trackers);
    if (recent.length < 3) return "Log at least 3 daily trackers within the past 3 days to estimate burnout.";
    const scores = recent.map(calcBurnoutScore);
    const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
    const weather = getBurnoutWeather(avg);
    const avgMood = recent.reduce((s, t) => s + (t.mood_score ?? 5), 0) / recent.length;
    const avgPressure = recent.reduce((s, t) => s + (t.pressure_score ?? 5), 0) / recent.length;
    const avgSleep = recent.reduce((s, t) => s + (t.sleep_hours ?? 7), 0) / recent.length;
    const issues = [];
    if (avgMood < 4) issues.push('low mood');
    else if (avgMood < 6) issues.push('moderate mood');
    if (avgPressure > 7) issues.push('high pressure');
    else if (avgPressure > 5) issues.push('elevated pressure');
    if (avgSleep < 6) issues.push('low sleep');
    else if (avgSleep < 7) issues.push('suboptimal sleep');
    const mainText = issues.length ? ` The main contributors are ${issues.join(', ')} — worth supporting those first.` : '';
    return `Your burnout score over the last 3 days averaged ${avg.toFixed(1)}/10, in the "${weather.label}" range.${mainText}`;
  }, [trackers]);
  return (
    <Box
      meaning="Reads your last 3 days (mood, sleep, pressure, study hours) as a 0–10 burnout score — lower is calmer. The emoji 'weather' is a quick read on how that score currently feels. Contributing factors highlight which inputs are pulling the score up."
      dataSays={dataSays}
    />
  );
}

export function WellnessTrendsExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const days = lastNDays(trackers, 30).sort((a, b) => a.date.localeCompare(b.date));
    if (!days.length) return "No tracker entries in the last 30 days — keep checking in to build a trend.";
    const avgMood = days.reduce((s, t) => s + (t.mood_score ?? 0), 0) / days.length;
    const avgSleep = days.reduce((s, t) => s + (t.sleep_hours ?? 0), 0) / days.length;
    const avgStress = days.reduce((s, t) => s + (t.pressure_score ?? 0), 0) / days.length;
    const first = days[0];
    const last = days[days.length - 1];
    const moodDelta = (last.mood_score ?? avgMood) - (first.mood_score ?? avgMood);
    const dir = moodDelta > 1
      ? `up about ${Math.round(moodDelta)} points`
      : moodDelta < -1 ? `down about ${Math.abs(Math.round(moodDelta))} points`
      : 'roughly flat';
    return `Across ${days.length} entries in the last 30 days: mood averaged ${avgMood.toFixed(1)}/10 (now ${dir} vs the start), sleep ${avgSleep.toFixed(1)}h, pressure ${avgStress.toFixed(1)}/10. Toggle 7d / 14d / 30d above the chart to zoom in.`;
  }, [trackers]);
  return (
    <Box
      meaning="Three separate trend lines over time — mood, sleep and stress. The faint line is your raw daily value; the bold line is a 3-day rolling average that smooths daily spikes so the direction is easier to read. Use the 7/14/30 toggle to choose the window."
      dataSays={dataSays}
    />
  );
}

export function WeeklyRhythmExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const { insights, ready, loggedDays } = buildWeeklyRhythm(trackers);
    if (!ready) {
      return `You've logged ${loggedDays} day${loggedDays === 1 ? '' : 's'} so far — around a week of check-ins is enough to start reading your weekly rhythm.`;
    }
    if (insights.length === 0) return 'Your week looks even so far — no day stands out as clearly lighter or heavier yet.';
    return insights.map(i => i.text).join(' ');
  }, [trackers]);
  return <Box meaning={WEEKLY_RHYTHM_MEANING} dataSays={dataSays} />;
}

export function PatternDetectionExplainer({ trackers = [] }) {
  const dataSays = useMemo(() => {
    const recent = recentThreeDaysSorted(trackers);
    if (recent.length < 3) return "Need at least 3 tracker entries within the last 3 days to surface patterns.";
    const bits = [];
    const valid = recent.filter(t => t.sleep_hours != null && t.mood_score != null);
    if (valid.length >= 3) {
      const corr = pearson(valid.map(t => t.sleep_hours), valid.map(t => t.mood_score));
      if (corr > 0.5) bits.push('sleep and mood rise together strongly');
      else if (corr > 0.3) bits.push('sleep has a moderate lift on your mood');
      else if (corr < -0.3) bits.push("sleep and mood move in opposite directions (unusual)");
      else bits.push("sleep isn't the dominant driver of your mood right now");
    }
    if (recent.some(t => (t.study_hours ?? 0) > 8 && (t.mood_score ?? 0) < 5)) {
      bits.push('heavy study days coincided with lower mood');
    } else {
      bits.push('study load seems manageable for your mood');
    }
    const spikes = recent.filter(t => (t.pressure_score ?? 0) >= 8);
    if (spikes.length) {
      bits.push(`${spikes.length} high-stress spike${spikes.length === 1 ? '' : 's'} (8+/10)`);
      const recoveries = spikes.map(s => {
        const i = recent.findIndex(t => t === s);
        const after = recent.slice(i + 1, i + 4);
        const idx = after.findIndex(d => (d.mood_score ?? 0) >= 6 && (d.pressure_score ?? 0) <= 5);
        return idx >= 0 ? idx + 1 : null;
      }).filter(r => r !== null);
      if (recoveries.length) {
        const avg = Math.round(recoveries.reduce((a, b) => a + b, 0) / recoveries.length);
        bits.push(`takes about ${avg} day${avg === 1 ? '' : 's'} to recover after a spike`);
      }
    }
    return `Over your last ${recent.length} entries: ${bits.join('; ')}.`;
  }, [trackers]);
  return (
    <Box
      meaning="Looks at the last 3 days for three things: (1) lines up your sleep and mood so you can see if they move together (correlation), (2) plots each day's study hours against its mood to spot whether heavy workload costs you, (3) flags pressure spikes ≥8/10 and how many days it took to recover."
      dataSays={dataSays}
    />
  );
}