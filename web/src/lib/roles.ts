export const ROLES = {
  PRESIDENT_TECHNIQUE: 'PRESIDENT_TECHNIQUE',
  CONSEILLER_TECHNIQUE: 'CONSEILLER_TECHNIQUE',
  COORDINATEUR_REGIONAL: 'COORDINATEUR_REGIONAL',
  ENTRAINEUR: 'ENTRAINEUR',
  CLUB_VIEWER: 'CLUB_VIEWER',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export const ADMIN_ROLES: RoleName[] = [ROLES.PRESIDENT_TECHNIQUE, ROLES.CONSEILLER_TECHNIQUE];
export const REGION_ADMIN_ROLES: RoleName[] = [...ADMIN_ROLES, ROLES.COORDINATEUR_REGIONAL];
export const RESULT_ENTRY_ROLES: RoleName[] = [...REGION_ADMIN_ROLES, ROLES.ENTRAINEUR];

export function isAdmin(role?: string | null) {
  return !!role && ADMIN_ROLES.includes(role as RoleName);
}
export function isRegionAdmin(role?: string | null) {
  return !!role && REGION_ADMIN_ROLES.includes(role as RoleName);
}
export function isCoach(role?: string | null) {
  return role === ROLES.ENTRAINEUR;
}
export function canManageCompetitions(role?: string | null) {
  return isAdmin(role);
}
export function canManageActivities(role?: string | null) {
  return isRegionAdmin(role);
}
export function canManagePlayers(role?: string | null) {
  return isRegionAdmin(role) || isCoach(role);
}
export function canDeletePlayers(role?: string | null) {
  return isRegionAdmin(role);
}
export function canManageNationalTeamAdmin(role?: string | null) {
  return isAdmin(role);
}
export function canManageNationalTeamContent(role?: string | null) {
  return isRegionAdmin(role) || isCoach(role);
}
export function canManageDocuments(role?: string | null) {
  return isRegionAdmin(role);
}
export function canManageUsers(role?: string | null) {
  return role === ROLES.PRESIDENT_TECHNIQUE;
}
export function canManageRegionsClubs(role?: string | null) {
  return isRegionAdmin(role);
}
