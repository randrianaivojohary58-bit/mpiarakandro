
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { UpdateShiftDto } from './dto/update-shift.dto.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateShiftDto } from './dto/create-shift.dto.js';

@Injectable()
export class ShiftsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateShiftDto) {
    const code = dto.code.trim().toUpperCase();

    const existing = await this.prisma.shift.findUnique({
      where: { code },
    });

    if (existing) {
      throw new ConflictException(
        'Cette tranche horaire existe déjà.',
      );
    }

    const start = this.toMinutes(dto.startTime);
    const end = this.toMinutes(dto.endTime);

    if (end <= start) {
      throw new BadRequestException(
        "L'heure de fin doit être après l'heure de début.",
      );
    }

    if (dto.durationMinutes !== end - start) {
      throw new BadRequestException(
        'La durée indiquée ne correspond pas aux horaires.',
      );
    }

    return this.prisma.shift.create({
      data: {
        code,
        name: dto.name.trim(),
        startTime: dto.startTime,
        endTime: dto.endTime,
        durationMinutes: dto.durationMinutes,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async findAll() {
    const shifts = await this.prisma.shift.findMany({
      orderBy: { startTime: 'asc' },
    });

    const totalMinutes = shifts
      .filter((shift) => shift.isActive)
      .reduce(
        (total, shift) => total + shift.durationMinutes,
        0,
      );

    return {
      total: shifts.length,
      totalActiveMinutes: totalMinutes,
      totalActiveHours: Number(
        (totalMinutes / 60).toFixed(2),
      ),
      shifts,
    };
  }

  async findOne(id: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
    });

    if (!shift) {
      throw new NotFoundException(
        'Tranche horaire introuvable.',
      );
    }

    return shift;
  }


  async update(id: string, dto: UpdateShiftDto) {
    const existing = await this.findOne(id);

    const startTime = dto.startTime ?? existing.startTime;
    const endTime = dto.endTime ?? existing.endTime;

    const start = this.toMinutes(startTime);
    const end = this.toMinutes(endTime);

    if (end <= start) {
      throw new BadRequestException(
        "L'heure de fin doit être après l'heure de début.",
      );
    }

    const durationMinutes = end - start;

    if (
      dto.durationMinutes !== undefined &&
      dto.durationMinutes !== durationMinutes
    ) {
      throw new BadRequestException(
        'La durée indiquée ne correspond pas aux horaires.',
      );
    }

    return this.prisma.shift.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        startTime,
        endTime,
        durationMinutes,
        ...(dto.isActive !== undefined && {
          isActive: dto.isActive,
        }),
      },
    });
  }


  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
}
