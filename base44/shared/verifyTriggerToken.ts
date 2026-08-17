import { secrets } from 'base44:runtime';

// Shared access guard for backend functions invoked by scheduled workflows.
//
// Scheduled/workflow runs have NO authenticated user context — at the auth
// layer they look identical to an anonymous external HTTP request — so we
// distinguish legitimate internal triggers via a shared secret token that the
// workflow passes in the request body (`args.trigger_token`). The matching
// value lives in the WORKFLOW_TRIGGER_TOKEN Base44 secret. Admins may
// still invoke these functions manually for ad-hoc operations.

export async function verifyWorkflowTrigger(
  req: Request,
  base44: any,
): Promise<{ ok: boolean; body: any }> {
  // Parse the request body once and reuse it for both the token check and any
  // caller-supplied args — the body stream can only be consumed a single time.
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    /* no JSON body */
  }

  // 1) Internal workflow trigger: body carries the shared secret.
  // Prefer the Base44 secret (same store as APP_PUBLIC_URL); fall back to a Deno
  // env var so rotation keeps working regardless of which store is populated.
  const expected = secrets.get('WORKFLOW_TRIGGER_TOKEN') || Deno.env.get('WORKFLOW_TRIGGER_TOKEN');
  const token = body?.trigger_token;
  if (expected && token && token === expected) return { ok: true, body };

  // 2) Admin manual trigger.
  try {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      const u = await base44.auth.me();
      if (u && u.role === 'admin') return { ok: true, body };
    }
  } catch {
    /* no user context */
  }

  return { ok: false, body };
}