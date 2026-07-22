// Average multiple tracker entries for the same day into one
export function averageTrackersByDate(trackers) {
  const byDate = {};
  trackers.forEach(t => {
    if (!byDate[t.date]) byDate[t.date] = [];
    byDate[t.date].push(t);
  });
  return Object.entries(byDate)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, entries]) => {
      // Sort entries newest-first within the day
      const sorted = [...entries].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      const latest = sorted[0];
      return ({
        date,
        id: latest.id,
        // Only mood is averaged
        mood_score: Math.round((entries.reduce((s, e) => s + (e.mood_score || 5), 0) / entries.length) * 10) / 10,
        // Sleep, study, pressure come from the latest entry only
        sleep_hours: latest.sleep_hours ?? 7,
        study_hours: latest.study_hours ?? 0,
        pressure_score: latest.pressure_score ?? 5,
        social_energy: latest.social_energy,
        physical_symptoms: [...new Set(entries.flatMap(e => e.physical_symptoms || []))],
        deadlines: [...new Set(entries.flatMap(e => e.deadlines || []))],
        notes: entries.map(e => e.notes).filter(Boolean).join('\n---\n'),
        count: entries.length
      });
    });
}

// Calculate burnout score from averaged trackers (0-10, never below 0)
export function calcBurnoutScore(tracker) {
  if (!tracker) return null;
  return Math.max(0, Math.min(10, ((tracker.pressure_score || 5) * 2 + (10 - (tracker.mood_score || 5))) / 3));
}

// Get weather label from burnout score - NO NUMBERS, only analogies
export function getBurnoutWeather(score) {
  if (score === null || score === undefined) return null;
  if (score < 3) return { label: 'Clear Skies', emoji: '☀️', colorFrom: 'from-amber-50', colorTo: 'to-yellow-50', textColor: 'text-amber-700', desc: "You're doing great! Keep it up." };
  if (score < 6) return { label: 'Partly Cloudy', emoji: '⛅', colorFrom: 'from-sky-50', colorTo: 'to-blue-50', textColor: 'text-sky-700', desc: 'Some stress present. Take care of yourself today.' };
  if (score < 8) return { label: 'Storm Warning', emoji: '🌩️', colorFrom: 'from-indigo-50', colorTo: 'to-violet-100', textColor: 'text-indigo-700', desc: 'High stress detected. Try a coping tool today.' };
  return { label: 'Heavy Storm', emoji: '⛈️', colorFrom: 'from-slate-100', colorTo: 'to-indigo-100', textColor: 'text-slate-700', desc: "You're carrying a lot right now. Please reach out for support." };
}

export function getMoodEmoji(score) {
  if (score >= 8.5) return '😄';
  if (score >= 7) return '😊';
  if (score >= 5) return '😐';
  if (score >= 3) return '😔';
  return '😢';
}

export function getEnergyWind(moodScore) {
  if (moodScore >= 7) return { emoji: '💨', label: 'Strong Wind' };
  if (moodScore >= 4) return { emoji: '🌬️', label: 'Light Breeze' };
  return { emoji: '🍃', label: 'Still Air' };
}

export function getStressCloud(pressureScore) {
  if (pressureScore >= 7) return { emoji: '☁️', label: 'Heavy Clouds ☁️☁️' };
  if (pressureScore >= 4) return { emoji: '☁️', label: 'Some Clouds' };
  return { emoji: '✨', label: 'Clear' };
}