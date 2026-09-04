import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Permanently deletes every personal record belonging to the calling user,
// scoped strictly to their own email — so it can never touch another user's
// data. Auth required; deletion runs under the service role (bypasses RLS) but
// every query is locked to the authenticated user's email. The auth account
// itself is managed by the platform and is not deleted here; the client logs
// the user out after their data is purged.

const ENTITIES = [
  'MoodEntry', 'JournalEntry', 'DailyTracker', 'ActivityLog', 'SleepLog',
  'TodoItem', 'WeeklyChallenge', 'WeeklyGoal', 'CopingToolRating',
  'TherapistRating', 'HabitFreeze',
];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const email = user.email;

    const counts: Record<string, number> = {};
    for (const name of ENTITIES) {
      const res = await base44.asServiceRole.entities[name].deleteMany({ created_by: email });
      counts[name] = (res as any)?.deleted ?? 0;
    }
    // Chat sessions where this user is a participant.
    const chatRes = await base44.asServiceRole.entities.ChatSession.deleteMany({
      $or: [{ user1_email: email }, { user2_email: email }],
    });
    counts.ChatSession = (chatRes as any)?.deleted ?? 0;
    // Finally the profile itself.
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ created_by: email });
    for (const p of profiles) {
      await base44.asServiceRole.entities.UserProfile.delete(p.id);
    }
    counts.UserProfile = profiles.length;

    return Response.json({ deleted: counts });
  } catch (error) {
    console.error('deleteAccount failed:', error);
    return Response.json({ error: 'Could not delete your account right now. Please try again later.' }, { status: 500 });
  }
}