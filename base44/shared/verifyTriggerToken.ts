import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Shared access guard for backend functions invoked by scheduled workflows,
// entity-trigger workflows, and admins.
//
// Workflow/scheduled runs carry no end-user identity at the auth layer — to the
// function they look anonymous — so distinguishing a legitimate internal
// trigger from a random external HTTP call cannot rely on user auth. Instead
// the Base44 platform injects a service-role credential
// (`base44-service-authorization`) on every internal invocation (workflow
// runs, the test runner), which `base44.asServiceRole` consumes. An external
// caller cannot forge that credential, so a successful read-only service-role
// probe proves the call originated from the Base44 platform. Admins may still
// invoke these functions manually.
//
// No shared secret is hardcoded anywhere in the app.

export async function verifyWorkflowTrigger(
  req: Request,
  _base44: any,
): Promise<{ ok: boolean; body: any }> {
  // Parse the request body once and reuse it for caller-supplied args — the
  // body stream can only be consumed a single time.
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    /* no JSON body */
  }

  const base44 = createClientFromRequest(req);

  // 1) Admin manual trigger.
  let userPresent = false;
  let userRole: string | undefined;
  try {
    if (await base44.auth.isAuthenticated()) {
      userPresent = true;
      const u = await base44.auth.me();
      userRole = u?.role;
    }
  } catch {
    /* no user context — treat as anonymous internal invocation */
  }
  if (userPresent && userRole === 'admin') return { ok: true, body };

  // 2) Platform-internal trigger (scheduled/entity-trigger workflow runs have
  //    no end-user): prove provenance by exercising the platform service
  //    credential with a read-only entity probe. External anonymous callers
  //    lack a valid service credential, so the probe throws and we reject.
  if (!userPresent) {
    try {
      await base44.asServiceRole.entities.UserProfile.list(undefined, 1);
      return { ok: true, body };
    } catch {
      /* not a valid platform-internal call */
    }
  }

  return { ok: false, body };
}