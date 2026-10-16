import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import FeedbackIntro from '@/components/feedback/FeedbackIntro';
import FeedbackQuestion from '@/components/feedback/FeedbackQuestion';
import FeedbackChoice from '@/components/feedback/FeedbackChoice';
import FeedbackChips from '@/components/feedback/FeedbackChips';
import FeedbackPrivacyNote from '@/components/feedback/FeedbackPrivacyNote';
import FeedbackDoneCard from '@/components/feedback/FeedbackDoneCard';

const HELPFULNESS_OPTIONS = [
  { value: 'yes_a_lot', label: 'Yes, a lot!', emoji: '🌟' },
  { value: 'yes_a_little', label: 'Yes, a little.', emoji: '🙂' },
  { value: 'not_sure', label: "I'm not sure yet.", emoji: '🤔' },
  { value: 'not_really', label: 'Not really.', emoji: '😐' },
  { value: 'not_at_all', label: 'Not at all.', emoji: '🙁' },
];

const FEATURE_OPTIONS = [
  { value: 'mood_tracking', label: 'Mood tracking', emoji: '💭' },
  { value: 'sleep_tracking', label: 'Sleep tracking', emoji: '😴' },
  { value: 'pressure_tracking', label: 'Academic pressure tracking', emoji: '📚' },
  { value: 'journaling', label: 'Journaling', emoji: '✍️' },
  { value: 'coping_tools', label: 'Coping tools', emoji: '🌬️' },
  { value: 'burnout_analysis', label: 'Burnout Analysis', emoji: '🔥' },
  { value: 'recovery_score', label: 'Recovery Score', emoji: '🌱' },
  { value: 'other', label: 'Other', emoji: '➕' },
  { value: 'nothing_yet', label: "I haven't found a useful feature yet", emoji: '🔎' },
];

const PATTERN_OPTIONS = [
  { value: 'yes_definitely', label: 'Yes, definitely.', emoji: '✅' },
  { value: 'a_few_things', label: "I've noticed a few things.", emoji: '👀' },
  { value: 'not_yet', label: 'Not yet.', emoji: '⏳' },
  { value: 'not_sure', label: "I'm not sure.", emoji: '🤷' },
  { value: 'rather_not_say', label: "I'd rather not answer.", emoji: '🔒' },
];

const IMPACT_OPTIONS = [
  { value: 'emotions_better', label: 'I understand my emotions better.', emoji: '💗' },
  { value: 'habit_patterns', label: 'I recognize patterns in my habits.', emoji: '🔁' },
  { value: 'stress_awareness', label: "I'm more aware of my stress.", emoji: '🌡️' },
  { value: 'reflect_routines', label: 'I reflect on my routines more often.', emoji: '🪞' },
  { value: 'coping_explored', label: "I've explored coping strategies.", emoji: '🧘' },
  { value: 'other_way', label: 'It has helped me in another way.', emoji: '✨' },
  { value: 'no_benefit_yet', label: "I haven't noticed a benefit yet.", emoji: '🌫️' },
  { value: 'too_early', label: "It's too early to tell.", emoji: '🕰️' },
  { value: 'rather_not_say', label: "I'd rather not answer.", emoji: '🔒' },
];

const EMPTY_ANSWERS = {
  helpfulness: '',
  useful_features: [],
  feature_notes: '',
  pattern_awareness: '',
  pattern_notes: '',
  everyday_impact: [],
  impact_example: '',
  suggestions: '',
};

export default function FeedbackImpact() {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState('');

  // Only the sharing history is read here (how many times, last date). The
  // answers themselves are never stored against the account.
  const { data: profile, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const rows = await base44.entities.UserProfile.filter({ created_by: user.email });
      return rows[0] || null;
    },
    retry: false,
  });

  const today = new Date().toLocaleDateString('en-CA');
  const sharedToday = profile?.last_feedback_date === today;
  const sharedBefore = (profile?.feedback_count || 0) > 0;
  const thisNumber = (profile?.feedback_count || 0) + 1;

  const hasAnswer = useMemo(
    () => Object.values(answers).some((value) => (Array.isArray(value) ? value.length > 0 : Boolean(value))),
    [answers]
  );

  const send = useMutation({
    mutationFn: async () => (await base44.functions.invoke('submitFeedback', answers)).data,
    onSuccess: (data) => {
      setSent(data);
      setAnswers(EMPTY_ANSWERS);
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
    onError: (err) => setError(err?.response?.data?.error || 'That did not send just now. Please try again in a moment.'),
  });

  const set = (key) => (value) => {
    setError('');
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const optional = <span className="font-normal text-muted-foreground">(optional)</span>;

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-28">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </Link>

        <FeedbackIntro
          sharedBefore={sharedBefore}
          thisNumber={thisNumber}
          lastDate={profile?.last_feedback_date || ''}
        />

        {isLoading ? (
          <div className="rounded-3xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">Getting things ready…</div>
        ) : sent ? (
          <FeedbackDoneCard
            heading="Thank you — that helps"
            message={
              sent.stage === 'follow_up'
                ? 'Your answers are with the MiMynd team, saved as a follow-up so changes over time show up.'
                : 'Your answers are with the MiMynd team. They are the first ones you have shared.'
            }
            note="You can share again whenever you like. Nothing will be sent to you about it."
          />
        ) : sharedToday ? (
          <FeedbackDoneCard
            heading="You already shared feedback today"
            message="Thank you. That is more than enough for one day, and there is nothing you need to do now."
            note="The form opens again tomorrow if you want to add something."
          />
        ) : (
          <>
            <div className="space-y-4">
              <FeedbackQuestion step="A · Perceived helpfulness" title="Has MiMynd helped you understand your well-being better?">
                <FeedbackChoice options={HELPFULNESS_OPTIONS} value={answers.helpfulness} onChange={set('helpfulness')} />
              </FeedbackQuestion>

              <FeedbackQuestion step="B · Feature feedback" title="Which MiMynd features have been most useful to you?" hint="Tap as many as you like.">
                <FeedbackChips options={FEATURE_OPTIONS} values={answers.useful_features} onChange={set('useful_features')} />
                <div className="mt-4">
                  <Label htmlFor="feature_notes" className="text-xs font-bold text-foreground">
                    What do you like about these features, or what could be improved? {optional}
                  </Label>
                  <Textarea
                    id="feature_notes"
                    rows={3}
                    maxLength={2000}
                    value={answers.feature_notes}
                    onChange={(e) => set('feature_notes')(e.target.value)}
                    placeholder="Anything you want us to know…"
                    className="mt-1.5 rounded-2xl"
                  />
                </div>
              </FeedbackQuestion>

              <FeedbackQuestion
                step="C · Self-reflection"
                title="Since using MiMynd, have you noticed any patterns in your mood, sleep, academic pressure or other parts of your well-being?"
              >
                <FeedbackChoice options={PATTERN_OPTIONS} value={answers.pattern_awareness} onChange={set('pattern_awareness')} />
                <div className="mt-4">
                  <Label htmlFor="pattern_notes" className="text-xs font-bold text-foreground">
                    Anything you noticed, if you want to say more {optional}
                  </Label>
                  <Textarea
                    id="pattern_notes"
                    rows={3}
                    maxLength={2000}
                    value={answers.pattern_notes}
                    onChange={(e) => set('pattern_notes')(e.target.value)}
                    placeholder="For example: I sleep worse in exam weeks…"
                    className="mt-1.5 rounded-2xl"
                  />
                </div>
              </FeedbackQuestion>

              <FeedbackQuestion step="D · Everyday impact" title="Has MiMynd helped you in any way in your everyday life?" hint="Tap as many as fit.">
                <FeedbackChips options={IMPACT_OPTIONS} values={answers.everyday_impact} onChange={set('everyday_impact')} />
                <div className="mt-4">
                  <Label htmlFor="impact_example" className="text-xs font-bold text-foreground">
                    Would you like to share an example of how MiMynd has helped? {optional}
                  </Label>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Keep it general please — no names, school names, places or private details about you or anyone else.
                  </p>
                  <Textarea
                    id="impact_example"
                    rows={3}
                    maxLength={1500}
                    value={answers.impact_example}
                    onChange={(e) => set('impact_example')(e.target.value)}
                    placeholder="An example, with nothing personal in it…"
                    className="mt-1.5 rounded-2xl"
                  />
                </div>
              </FeedbackQuestion>

              <FeedbackQuestion step="E · Suggestions" title="What would make MiMynd more helpful, relevant or enjoyable for you?">
                <Textarea
                  rows={4}
                  maxLength={2000}
                  value={answers.suggestions}
                  onChange={(e) => set('suggestions')(e.target.value)}
                  placeholder="Ideas, small annoyances, anything at all…"
                  className="rounded-2xl"
                />
              </FeedbackQuestion>
            </div>

            <div className="mt-5">
              <FeedbackPrivacyNote />
            </div>

            {error && <p className="text-xs font-semibold text-destructive mt-4">{error}</p>}

            <Button
              onClick={() => send.mutate()}
              disabled={!hasAnswer || send.isPending}
              className="w-full mt-4 rounded-2xl h-12 text-sm font-bold"
            >
              <Send className="w-4 h-4 mr-2" />
              {send.isPending ? 'Sending…' : 'Send my feedback'}
            </Button>
            <p className="text-[11px] text-muted-foreground text-center mt-3">
              Only what you filled in above is sent, and you can leave at any point.
            </p>
          </>
        )}
      </div>
    </div>
  );
}