// Automation recipients come from the platform-owned account, never an editable profile field.
export async function profileRecipient(base44: any, profile: any): Promise<string | null> {
  if (!profile?.created_by_id) return null;
  const owner = await base44.asServiceRole.entities.User.get(profile.created_by_id);
  if (!owner || owner.id !== profile.created_by_id || !owner.email) return null;
  return owner.email;
}