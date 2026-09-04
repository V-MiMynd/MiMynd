import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Generates a compassionate AI reflection on a single journal entry. The prompt
// is fixed server-side so a client can never supply its own prompt and burn
// integration credits on arbitrary LLM calls — it only passes the entry text.
// Auth is required (the user must be logged in), and the integration runs under
// the service role so it doesn't depend on the caller's token scope.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const content = String(body?.content || '').trim();
    if (!content) return Response.json({ error: 'missing content' }, { status: 400 });

    const entry = content.substring(0, 2000);

    const prompt = `You are a compassionate journaling coach. Read the following journal entry and provide:
1. One key emotional insight about what the person seems to be feeling or processing
2. Any negative thought patterns you notice (e.g. catastrophizing, self-criticism) with a gentle reframe for each
3. One affirming statement about the person's strength shown in this entry

Journal entry:
"${entry}"

Be warm, concise, and non-judgmental. Use simple language.

Format strictly as plain text with three short parts, each starting with its number and a short label in capitals (e.g. "1. WHAT I'M SENSING:"). Do NOT use any markdown — no hashtags (#), no asterisks (**), no bold, no heading symbols, no bullet points. Do not add decorative emojis or stars anywhere. Keep each part to one or two sentences.`;

    const reflection = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const text = typeof reflection === 'string' ? reflection : String(reflection ?? '');
    return Response.json({ reflection: text });
  } catch (error) {
    console.error('reflectOnJournal failed:', error);
    return Response.json({ error: 'Could not generate a reflection right now. Please try again later.' }, { status: 500 });
  }
}