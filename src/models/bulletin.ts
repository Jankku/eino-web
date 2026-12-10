import { DateTime, Duration } from 'luxon';
import { z } from '../zod';
import type { Schemas } from '../data/client';
import { listingAll } from '../utils/enumUtil';
import { apiEnum } from '../utils/zodUtil';

export type DbBulletin = Schemas['Bulletin'];

export type BulletinType = DbBulletin['type'];
export const bulletinTypes = [
  'success',
  'info',
  'warning',
  'error',
] as const satisfies readonly BulletinType[];

export type BulletinVisibility = DbBulletin['visibility'];
export const bulletinVisibilities = [
  'public',
  'authenticated',
  'user',
  'condition',
] as const satisfies readonly BulletinVisibility[];

export type BulletinCondition = NonNullable<DbBulletin['condition']>;
export const bulletinConditions = listingAll<BulletinCondition>()([
  '2fa_not_enabled',
  '2fa_backup_codes_missing',
  'email_not_verified',
  'account_anniversary',
]);

export const bulletinSchema = z.object({
  title: z.string().min(1),
  message: z.string().nullish(),
  name: z.string().nullish(),
  type: z.enum(bulletinTypes),
  visibility: z.enum(bulletinVisibilities),
  condition: apiEnum<BulletinCondition>().nullish(),
  start_date: z.string(),
  end_date: z.string(),
});

export type Bulletin = z.infer<typeof bulletinSchema>;

export const getBulletinDefaults = (): Bulletin => ({
  title: '',
  message: '',
  name: '',
  type: 'info',
  visibility: 'public',
  condition: null,
  start_date: DateTime.now()
    .plus(Duration.fromObject({ minutes: 1 }))
    .toISO(),
  end_date: DateTime.now()
    .plus(Duration.fromObject({ minutes: 1 }))
    .toISO(),
});
