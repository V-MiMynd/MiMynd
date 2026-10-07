// Day-of-week analysis: reads a user's own tracker history and says what their
// week actually looks like — which days run low, whether school days cost them,
// when pressure peaks. Shared by the card on the Feelings page and its explainer.

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const WEEKLY_RHYTHM_MEANING =
  'Groups every check-in you have logged by the day of the week it fell on, then averages your mood, pressure and sleep for each day. The bars are your average mood per weekday across your whole history, so you can see which days consistently run lighter or heavier than the rest. It refreshes itself every time you log.';

// A week of data is the minimum before day-of-week claims mean anything.
const MIN_LOGGED_DAYS = 7;

export function average(numbers) {
  return numbers.length ? numbers.reduce((sum, n) => sum + n, 0) / numbers.length : null;
}

export function buildWeeklyRhythm(trackers = []) {
  const buckets = DAY_NAMES.map((name, i) => ({
    day: i, name, short: DAY_SHORT[i], mood: [], pressure: [], sleep: [],
  }));

  trackers.forEach(t => {
    if (!t?.date) return;
    const d = new Date(t.date + 'T12:00:00');
    if (Number.isNaN(d.getTime())) return;
    const b = buckets[d.getDay()];
    if (typeof t.mood_score === 'number') b.mood.push(t.mood_score);
    if (typeof t.pressure_score === 'number') b.pressure.push(t.pressure_score);
    if (typeof t.sleep_hours === 'number' && t.sleep_hours > 0) b.sleep.push(t.sleep_hours);
  });

  const days = buckets.map(b => ({
    day: b.day,
    name: b.name,
    short: b.short,
    mood: average(b.mood),
    pressure: average(b.pressure),
    sleep: average(b.sleep),
    samples: b.mood.length,
  }));

  const loggedDays = trackers.filter(t => t?.date).length;
  if (loggedDays < MIN_LOGGED_DAYS) return { days, insights: [], ready: false, loggedDays };

  const insights = [];
  const weekdays = days.filter(d => d.day >= 1 && d.day <= 5);
  const weekend = days.filter(d => d.day === 0 || d.day === 6);
  const weekdayMood = average(weekdays.filter(d => d.mood !== null).map(d => d.mood));
  const weekendMood = average(weekend.filter(d => d.mood !== null).map(d => d.mood));

  if (weekdayMood !== null && weekendMood !== null) {
    const gap = weekendMood - weekdayMood;
    if (gap >= 0.4) {
      insights.push({
        emoji: '📅',
        text: `School days run lower for you. Your mood averages ${weekdayMood.toFixed(1)}/10 Monday to Friday, about ${gap.toFixed(1)} below your weekends (${weekendMood.toFixed(1)}/10).`,
      });
    } else if (gap <= -0.4) {
      insights.push({
        emoji: '🗓️',
        text: `Your weekends are actually the heavier part of your week: ${weekendMood.toFixed(1)}/10 versus ${weekdayMood.toFixed(1)}/10 on school days.`,
      });
    } else {
      insights.push({
        emoji: '⚖️',
        text: `Your mood holds fairly steady across the week — ${weekdayMood.toFixed(1)}/10 on school days and ${weekendMood.toFixed(1)}/10 at weekends.`,
      });
    }
  }

  // Which single weekday is reliably the hardest, and where you feel best.
  const sampledDays = days.filter(d => d.mood !== null && d.samples >= 2);
  if (sampledDays.length >= 3) {
    const hardest = sampledDays.reduce((worst, d) => (d.mood < worst.mood ? d : worst));
    const best = sampledDays.reduce((top, d) => (d.mood > top.mood ? d : top));
    const gap = best.mood - hardest.mood;
    if (gap >= 0.5) {
      insights.push({
        emoji: '🌧️',
        text: `${hardest.name}s are your hardest day — you average ${hardest.mood.toFixed(1)}/10, about ${gap.toFixed(1)} below your best day (${best.name}s at ${best.mood.toFixed(1)}/10).`,
      });
    } else {
      insights.push({
        emoji: '📊',
        text: `No single day stands out as your hardest — your weekdays all sit within about ${gap.toFixed(1)} points of each other.`,
      });
    }
  }

  // When pressure peaks.
  const pressuredDays = days.filter(d => d.pressure !== null && d.samples >= 2);
  if (pressuredDays.length >= 3) {
    const overallPressure = average(pressuredDays.map(d => d.pressure));
    const peak = pressuredDays.reduce((worst, d) => (d.pressure > worst.pressure ? d : worst));
    if (peak.pressure >= 5 && peak.pressure - overallPressure >= 0.6) {
      insights.push({
        emoji: '🌩️',
        text: `Pressure peaks on ${peak.name}s (${peak.pressure.toFixed(1)}/10 against your ${overallPressure.toFixed(1)}/10 average). Worth planning something kind for that day.`,
      });
    }
  }

  // School nights versus weekends, sleep-wise.
  const weekdaySleep = average(weekdays.filter(d => d.sleep !== null).map(d => d.sleep));
  const weekendSleep = average(weekend.filter(d => d.sleep !== null).map(d => d.sleep));
  if (weekdaySleep !== null && weekendSleep !== null && weekendSleep - weekdaySleep >= 0.5) {
    insights.push({
      emoji: '😴',
      text: `You sleep about ${(weekendSleep - weekdaySleep).toFixed(1)}h less on school nights (${weekdaySleep.toFixed(1)}h) than at weekends (${weekendSleep.toFixed(1)}h).`,
    });
  }

  return { days, insights, ready: true, loggedDays };
}