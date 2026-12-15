
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { TeamsModule } from './teams/teams.module.js';
import { ShiftsModule } from './shifts/shifts.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { ProspectsModule } from './prospects/prospects.module.js';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, TeamsModule, ShiftsModule, AttendanceModule, ProspectsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
