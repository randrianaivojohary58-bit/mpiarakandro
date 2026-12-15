
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CheckInDto {
  @IsUUID()
  @IsNotEmpty()
  shiftId: string;
}
