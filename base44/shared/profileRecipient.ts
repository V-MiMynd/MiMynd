// Where an automated message is delivered is decided from the platform-owned
// account, never from a field the profile owner can edit — a user-editable
// address must never be able to redirect app mail to a third party.
export async function profileRecipient(
  base44: any,
  profile: any,
  cache?: Map<string, string | null>,
): Promise<string | null> {
  const ownerId = profile?.created_by_id;
  if (!ownerId) return null;
  if (cache?.has(ownerId)) return cache.get(ownerId) ?? null;
  let recipient: string | null = null;
  try {
    const owner = await base44.asServiceRole.entities.User.get(ownerId);
    if (owner && owner.id === ownerId && owner.email) recipient = String(owner.email);
  } catch {
    recipient = null;
  }
  cache?.set(ownerId, recipient);
  return recipient;
}