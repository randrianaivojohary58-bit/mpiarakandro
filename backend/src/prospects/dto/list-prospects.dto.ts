
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsEnum,
  Min,
  Max,
} from 'class-validator';

import { ProspectStatus } from '../../generated/prisma/enums.js';

export class ListProspectsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @IsEnum(ProspectStatus)
  status?: ProspectStatus;
}
