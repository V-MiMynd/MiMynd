import React from 'react';

// One feedback question: a small step label, the question itself, an optional
// hint, then whatever answers the question offers.
export default function FeedbackQuestion({ step, title, hint, children }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{step}</p>
      <p className="text-sm font-bold text-foreground mt-1.5 leading-snug">{title}</p>
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
      <div className="mt-3.5">{children}</div>
    </div>
  );
}