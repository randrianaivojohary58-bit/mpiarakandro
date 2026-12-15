
import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const email = createUserDto.email.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException(
        'Cette adresse e-mail est déjà utilisée.',
      );
    }

    const passwordHash = await bcrypt.hash(
      createUserDto.password,
      12,
    );

    try {
      const user = await this.prisma.user.create({
        data: {
          firstName: createUserDto.firstName.trim(),
          lastName: createUserDto.lastName.trim(),
          email,
          passwordHash,
          role: createUserDto.role,
          status: 'ACTIVE',
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      });

      return {
        message: 'Utilisateur créé avec succès.',
        user,
      };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Cette adresse e-mail est déjà utilisée.',
        );
      }

      throw error;
    }
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
        select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        },
        orderBy: {
        createdAt: 'desc',
        },
    });

    return {
        total: users.length,
        users,
    };
    }
}
