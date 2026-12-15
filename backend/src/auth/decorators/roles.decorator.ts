
import { SetMetadata } from '@nestjs/common';

export type AppRole =
  | 'ADMIN'
  | 'MAILING_AGENT'
  | 'GOLD_CALLER';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: AppRole[]) =>
  SetMetadata(ROLES_KEY, roles);
