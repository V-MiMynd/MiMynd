import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Rewrites a raw, casually-written journal "talk" entry into a clean, readable
// first-person entry. The prompt is fixed server-side so a client can never
// supply its own prompt and burn integration credits on arbitrary LLM calls.
// Auth required (user-invoked); the integration runs under the service role so
// it doesn't depend on the caller's token scope.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const talkText = String(body?.talkText || '').trim();
    if (!talkText) return Response.json({ error: 'missing talkText' }, { status: 400 });

    const prompt = `The following is a raw, unfiltered personal journal entry written casually. Rewrite it as a clean, readable, first-person journal entry. Keep the meaning, tone, and personal details intact — just make it flow better, fix grammar, and organize it into paragraphs. Do NOT add anything new or change the meaning.\n\nRaw entry:\n${talkText.substring(0, 4000)}`;

    const polished = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const text = typeof polished === 'string' ? polished : String(polished ?? '');
    return Response.json({ polished: text });
  } catch (error) {
    console.error('polishJournalTalk failed:', error);
    return Response.json({ error: 'Could not polish your entry right now. Please try again later.' }, { status: 500 });
  }
}