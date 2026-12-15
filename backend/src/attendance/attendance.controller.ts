
import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { AttendanceService } from './attendance.service.js';
import { CheckInDto } from './dto/check-in.dto.js';

@Controller('attendance')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('MAILING_AGENT', 'GOLD_CALLER')
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
  ) {}

  @Post('check-in')
  checkIn(
    @Req() req: { user: { id: string } },
    @Body() dto: CheckInDto,
  ) {
    return this.attendanceService.checkIn(
      req.user.id,
      dto,
    );
  }
}
