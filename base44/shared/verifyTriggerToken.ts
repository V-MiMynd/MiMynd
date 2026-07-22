// Shared access guard for backend functions invoked by scheduled workflows.
//
// Scheduled/workflow runs have NO authenticated user context — at the auth
// layer they look identical to an anonymous external HTTP request — so we
// distinguish legitimate internal triggers via a shared secret token that the
// workflow passes in the request body (`args.trigger_token`). The matching
// value lives in the WORKFLOW_TRIGGER_TOKEN environment variable. Admins may
// still invoke these functions manually for ad-hoc operations.

export async function verifyWorkflowTrigger(
  req: Request,
  base44: any,
): Promise<boolean> {
  // 1) Internal workflow trigger: body carries the shared secret.
  const expected = Deno.env.get('WORKFLOW_TRIGGER_TOKEN');
  let token: string | undefined;
  try {
    const body = await req.json();
    token = body?.trigger_token;
  } catch {
    /* no JSON body */
  }
  if (expected && token && token === expected) return true;

  // 2) Admin manual trigger.
  try {
    const authed = await base44.auth.isAuthenticated();
    if (authed) {
      const u = await base44.auth.me();
      if (u && u.role === 'admin') return true;
    }
  } catch {
    /* no user context */
  }

  return false;
}