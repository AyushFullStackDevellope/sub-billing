/**
 * Assigned Users - shared types
 *
 * Structural contract for a user that can be assigned to an entity
 * (tenants/institutes today, any other entity going forward).
 */
export interface AssignedUserSummary {
  avatarUrl?: string | null;
  email: string;
  id: string;
  name: string;
  phone: string;
}
