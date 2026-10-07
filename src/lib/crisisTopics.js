// What a crisis line is *for*, matched against the user's own recent writing.
//
// Two groups of lines live in lib/crisisLines.js: the ones that are always on
// the Crisis Support page (911, 988, the text lines), and the ones that serve a
// specific problem. A line tagged with topics only appears when something the
// user actually wrote points at that topic, so the page stays short instead of
// listing every service at everyone.
import { HOTLINES } from './crisisLines';

export const TOPIC_KEYWORDS = {
  lgbtq:
    /lgbt|gay|lesbian|bisexual|transgender|\btrans\b|queer|non-?binary|came out|come out|coming out|out of the closet|closeted|homophob|transphob|gender dysphoria|pronouns/i,
  body_image:
    /body image|body dysmorph|dysmorph|eating disorder|anorexi|anorex|bulimi|binge|purging|starving myself|not eating|skipping meals|skipped meals|calorie|weight|weighing myself|bmi|overweight|underweight|skinny|too thin|mirror|feel fat|so fat/i,
  substance:
    /alcohol|drinking|drunk|vaping|\bvape\b|nicotine|weed|marijuana|cannabis|drugs|stoned|overdose|overdosing|addict|sober|cocaine|xanax|painkillers|getting high/i,
};

// Every topic the text points at. Pure keyword matching, no AI: it only decides
// which extra lines to offer, so a miss costs nothing.
export function detectTopics(text = '') {
  const value = String(text || '').toLowerCase();
  if (!value) return [];
  return Object.entries(TOPIC_KEYWORDS)
    .filter(([, pattern]) => pattern.test(value))
    .map(([topic]) => topic);
}

// The lines to show under "Suggested for you": only those whose topic came up.
export function suggestedLinesFor(topics = []) {
  if (!topics.length) return [];
  return HOTLINES.filter((line) => line.topics?.some((topic) => topics.includes(topic)));
}