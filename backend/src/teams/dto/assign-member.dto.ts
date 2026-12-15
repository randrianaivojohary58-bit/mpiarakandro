
import {
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

export class AssignMemberDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;
}
