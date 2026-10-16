import React from 'react';
import { Lock } from 'lucide-react';

// Shown right above the send button. Says plainly who can read what, and asks
// for nothing personal — without ever calling the answers anonymous.
export default function FeedbackPrivacyNote() {
  return (
    <div className="rounded-3xl border border-border bg-muted/40 p-5">
      <p className="text-sm font-bold text-foreground flex items-center gap-2">
        <Lock className="w-4 h-4 text-primary" /> Before you send
      </p>
      <ul className="text-xs text-muted-foreground mt-2 space-y-1.5 list-disc pl-4">
        <li>Your answers are stored without your name, email address or account attached to them, and only the app owner can read them.</li>
        <li>The app owner may have technical access to what is submitted, so please leave out anything that identifies you or anyone else.</li>
        <li>Do not include private health details, other people's names, or anything you would not want read.</li>
        <li>Your journal entries, moods, sleep and pressure records are not attached to this form.</li>
        <li>This is a questionnaire, not a diagnosis, and the answers are only used to improve MiMynd.</li>
      </ul>
    </div>
  );
}