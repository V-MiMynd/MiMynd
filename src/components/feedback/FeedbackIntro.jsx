import React from 'react';
import WinEmoji from '@/components/WinEmoji';

// The friendly opening on the Feedback & Impact page. Text sits on the theme's
// primary surface in its solid foreground colour (no faded text) so it stays
// readable in every biome.
export default function FeedbackIntro({ sharedBefore, thisNumber, lastDate }) {
  return (
    <div className="relative overflow-hidden rounded-3xl mb-5 bg-primary p-5 shadow-md">
      <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-20" aria-hidden>
        <WinEmoji emoji="💌" size={64} />
      </div>
      <h1 className="text-primary-foreground text-2xl font-black leading-tight relative">Feedback &amp; Impact</h1>
      <p className="text-primary-foreground text-sm mt-2 max-w-[85%] relative">
        You know MiMynd better than anyone. Tell us what is helping and what is not, and it shapes what comes next.
      </p>
      <p className="text-primary-foreground text-xs mt-3 font-semibold relative">
        {sharedBefore
          ? `You last shared feedback on ${lastDate}. This one is saved as a follow-up (#${thisNumber}), so we can see how things change over time.`
          : 'This is your first time sharing feedback. Thank you for helping.'}
      </p>
      <p className="text-primary-foreground text-xs mt-1.5 relative">
        Every question is optional. Skip anything you would rather not answer, and nothing will chase you about it.
      </p>
    </div>
  );
}