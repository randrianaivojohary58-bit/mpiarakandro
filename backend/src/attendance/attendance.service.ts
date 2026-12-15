
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CheckInDto } from './dto/check-in.dto.js';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async checkIn(userId: string, dto: CheckInDto) {
    const shift = await this.prisma.shift.findUnique({
      where: { id: dto.shiftId },
    });

    if (!shift || !shift.isActive) {
      throw new NotFoundException(
        'Tranche horaire introuvable ou inactive.',
      );
    }

    const now = new Date();

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Antananarivo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const getPart = (type: string) =>
      Number(parts.find((part) => part.type === type)?.value);

    const year = getPart('year');
    const month = getPart('month');
    const day = getPart('day');
    const hour = getPart('hour');
    const minute = getPart('minute');

    const workDate = new Date(
      Date.UTC(year, month - 1, day),
    );


const currentMinutes = hour * 60 + minute;

const [startHour, startMinute] = shift.startTime
  .split(':')
  .map(Number);

const [endHour, endMinute] = shift.endTime
  .split(':')
  .map(Number);

const shiftStartMinutes = startHour * 60 + startMinute;
const shiftEndMinutes = endHour * 60 + endMinute;

// Autorisation de pointer 5 minutes avant le début.
const earliestCheckIn = shiftStartMinutes - 5;

// Refuser les pointages trop tôt ou hors de la tranche.
if (
  currentMinutes < earliestCheckIn ||
  currentMinutes >= shiftEndMinutes
) {
  throw new BadRequestException(
    'Pointage impossible : vous êtes en dehors de votre tranche horaire autorisée.',
  );
}

// Calcul automatique du retard, sans pénalité pour une arrivée anticipée.
const lateMinutes = Math.max(
  0,
  currentMinutes - shiftStartMinutes,
);


    const existing = await this.prisma.attendance.findUnique({
      where: {
        userId_shiftId_workDate: {
          userId,
          shiftId: shift.id,
          workDate,
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        'Vous avez déjà effectué votre pointage pour cette tranche.',
      );
    }

    try {
      const attendance = await this.prisma.attendance.create({
        data: {
          userId,
          shiftId: shift.id,
          workDate,
          checkInAt: now,
          lateMinutes,
          status: 'IN_PROGRESS',
        },
        include: {
          shift: {
            select: {
              code: true,
              name: true,
              startTime: true,
              endTime: true,
            },
          },
        },
      });

      return {
        message: 'Pointage d’arrivée enregistré avec succès.',
        attendance,
      };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Vous avez déjà effectué votre pointage pour cette tranche.',
        );
      }

      throw error;
    }
  }
}
