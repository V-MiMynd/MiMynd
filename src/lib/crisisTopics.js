// What a crisis line is *for*, matched against the user's own recent writing.
//
// Every line a teen can use is listed on the Crisis Support page. A line tagged
// with topics serves one specific problem, so when something the user actually
// wrote points at that topic the page marks it "Suggested for you" and moves it
// to the top. The tag only decides what comes first — it never hides a line.
import { HOTLINES } from './crisisLines';

export const TOPIC_KEYWORDS = {
  lgbtq:
    /lgbt|gay|lesbian|bisexual|transgender|\btrans\b|queer|non-?binary|came out|come out|coming out|out of the closet|closeted|homophob|transphob|gender dysphoria|pronouns/i,
  body_image:
    /body image|body dysmorph|dysmorph|eating disorder|anorexi|anorex|bulimi|binge|purging|starving myself|not eating|skipping meals|skipped meals|calorie|weight|weighing myself|bmi|overweight|underweight|skinny|too thin|mirror|feel fat|so fat/i,
  substance:
    /alcohol|drinking|drunk|vaping|\bvape\b|nicotine|weed|marijuana|cannabis|drugs|stoned|overdose|overdosing|addict|sober|cocaine|xanax|painkillers|getting high/i,
  dating_abuse:
    /abusive|abus(ed|e|ing) me|hit(s|ting)? me|hurt(s|ing)? me|threaten(ed|ing|s)? me|controlling|possessive|jealous|toxic relationship|bad relationship|my boyfriend|my girlfriend|my partner|my ex\b|scared of (him|her|them)|won'?t let me|checks my phone/i,
  sexual_assault:
    /sexual assault|sexually assaulted|\brape|\braped\b|molest|sexual abuse|touched me|forced me|unwanted (sex|touch)|assaulted me|groped|sextortion|revenge porn/i,
  home_safety:
    /run(ning)? away|ran away|runaway|kicked me out|kicked out|thrown out|nowhere to (go|stay)|no place to stay|unsafe at home|not safe at home|scared to go home|scared of my (mom|dad|parents|stepdad|stepmom|family)|parents (fight|fighting)|hits me at home|foster (home|care)|homeless|couch surfing|sleeping in (my car|the street)/i,
  basic_needs:
    /no money|can'?t afford|don'?t have enough (money|food)|not enough food|hungry|food (bank|stamps|pantry)|free meals|evict(ed|ion)?|\brent\b|utilities (cut|shut)|no heat|electricity (bill|shut off)/i,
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

// The lines to mark "Suggested for you": those whose topic came up in the user's
// own recent writing.
export function suggestedLinesFor(topics = []) {
  if (!topics.length) return [];
  return HOTLINES.filter((line) => line.topics?.some((topic) => topics.includes(topic)));
}