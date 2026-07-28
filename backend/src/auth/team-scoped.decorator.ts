import { SetMetadata } from '@nestjs/common';

export const TEAM_SCOPE_KEY = 'teamScopeEntity';
export type TeamScopedEntity = 'club' | 'nationalTeam' | 'nationalTeamEvent';

/**
 * يقيّد المدرب (ENTRAINEUR) بفريقه (النادي) أو منتخبه الجهوي فقط.
 * - 'club': target clubId من body.clubId، أو من اللاعب/الفريق عبر params.id.
 * - 'nationalTeam': target teamId من params.id أو body.teamId.
 * - 'nationalTeamEvent': target teamId يُستخرج من TeamEvent عبر params.eventId.
 */
export const TeamScoped = (entity: TeamScopedEntity) => SetMetadata(TEAM_SCOPE_KEY, entity);
