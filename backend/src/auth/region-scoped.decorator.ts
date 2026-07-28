import { SetMetadata } from '@nestjs/common';

export const REGION_SCOPE_KEY = 'regionScopeEntity';
export type RegionScopedEntity = 'region' | 'club';

/**
 * يحدد كيفية استخراج regionId المستهدف من الطلب لمقارنته بإقليم المنسق الإقليمي.
 * - 'region': المعرّف في params.id هو نفسه regionId (أو body.regionId عند الإنشاء).
 * - 'club': يُستخرج regionId من body.regionId، أو من النادي الموجود عبر params.id، أو من query.regionId.
 */
export const RegionScoped = (entity: RegionScopedEntity) => SetMetadata(REGION_SCOPE_KEY, entity);
