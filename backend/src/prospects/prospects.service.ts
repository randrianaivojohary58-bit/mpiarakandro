
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProspectDto } from './dto/create-prospect.dto.js';
import { ProspectStatus } from '../generated/prisma/enums.js';
import { ListProspectsDto } from './dto/list-prospects.dto.js';
import { TransferProspectDto } from './dto/transfer-prospect.dto.js';

@Injectable()
export class ProspectsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    dto: CreateProspectDto,
    userId: string,
  ) {
    // 1. Vérifier l'agent connecté
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        status: true,
        memberships: {
          where: {
            endedAt: null,
          },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new NotFoundException(
        'Agent introuvable ou compte inactif.',
      );
    }

    // 2. Vérifier le rôle
    if (user.role !== 'MAILING_AGENT') {
      throw new BadRequestException(
        'Seuls les agents Mailing peuvent créer des prospects.',
      );
    }

    // 3. Vérifier l'équipe active
    if (user.memberships.length !== 1) {
      throw new BadRequestException(
        'Vous devez appartenir à une seule équipe active.',
      );
    }

    const membership = user.memberships[0];

    if (!membership.team.isActive) {
      throw new BadRequestException(
        'Votre équipe est désactivée.',
      );
    }

    // 4. Créer le prospect
    const prospect = await this.prisma.prospect.create({
      data: {
        teamId: membership.team.id,
        createdById: user.id,
        displayName: dto.displayName.trim(),
        externalId: dto.externalId?.trim() || null,
        platform: dto.platform?.trim() || null,
        country: dto.country?.trim() || null,
        language: dto.language?.trim() || null,
        notes: dto.notes?.trim() || null,
        status: 'NEW',
      },
      select: {
        id: true,
        displayName: true,
        externalId: true,
        platform: true,
        country: true,
        language: true,
        notes: true,
        status: true,
        createdAt: true,
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      message: 'Prospect créé avec succès.',
      prospect,
    };
  }


async findAll(
  dto: ListProspectsDto,
  userId: string,
  role: 'ADMIN' | 'MAILING_AGENT' | 'GOLD_CALLER',
) {
  const page = dto.page ?? 1;
  const limit = dto.limit ?? 20;
  const skip = (page - 1) * limit;

  if (role === 'GOLD_CALLER') {
    throw new ForbiddenException(
      'Les Gold Callers ne peuvent pas consulter cette liste.',
    );
  }

  const where = {
    ...(role === 'MAILING_AGENT'
      ? {
          OR: [
            { createdById: userId },
            { ownerMailingId: userId },
          ],
        }
      : {}),
    ...(dto.status ? { status: dto.status } : {}),
  };

  const [prospects, total] = await this.prisma.$transaction([
    this.prisma.prospect.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        displayName: true,
        platform: true,
        country: true,
        language: true,
        status: true,
        createdAt: true,
        firstContactAt: true,
        lastActivityAt: true,
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        ownerMailing: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    this.prisma.prospect.count({ where }),
  ]);

  return {
    data: prospects,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}


async transfer(
  prospectId: string,
  dto: TransferProspectDto,
  actorId: string,
  role: 'ADMIN' | 'MAILING_AGENT',
) {
  // Vérifier le prospect
  const prospect = await this.prisma.prospect.findUnique({
    where: { id: prospectId },
    select: {
      id: true,
      teamId: true,
      ownerMailingId: true,
    },
  });

  if (!prospect) {
    throw new NotFoundException('Prospect introuvable.');
  }

  // Un prospect doit déjà avoir un propriétaire
  if (!prospect.ownerMailingId) {
    throw new BadRequestException(
      'Ce prospect doit d’abord avoir un propriétaire Mailing.',
    );
  }

  // Un Mailing ne peut transférer que son propre prospect
  if (
    role === 'MAILING_AGENT' &&
    prospect.ownerMailingId !== actorId
  ) {
    throw new ForbiddenException(
      'Vous ne pouvez transférer que vos propres prospects.',
    );
  }

  // Empêcher un transfert vers le même agent
  if (prospect.ownerMailingId === dto.toUserId) {
    throw new BadRequestException(
      'Cet agent est déjà propriétaire du prospect.',
    );
  }

  // Vérifier que le destinataire est un Mailing actif
  // de la même équipe
  const destination = await this.prisma.user.findFirst({
    where: {
      id: dto.toUserId,
      role: 'MAILING_AGENT',
      status: 'ACTIVE',
      memberships: {
        some: {
          teamId: prospect.teamId,
          endedAt: null,
          team: {
            isActive: true,
          },
        },
      },
    },
    select: {
      id: true,
    },
  });

  if (!destination) {
    throw new BadRequestException(
      'Le destinataire doit être un agent Mailing actif de la même équipe.',
    );
  }

  // Enregistrer le transfert et changer le propriétaire
  const result = await this.prisma.$transaction(async (tx) => {
    const transfer = await tx.prospectTransfer.create({
      data: {
        prospectId: prospect.id,
        fromUserId: prospect.ownerMailingId!,
        toUserId: destination.id,
        transferredById: actorId,
        reason: dto.reason?.trim() || null,
      },
    });

    const updatedProspect = await tx.prospect.update({
      where: { id: prospect.id },
      data: {
        ownerMailingId: destination.id,
      },
      select: {
        id: true,
        displayName: true,
        ownerMailing: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      transfer,
      prospect: updatedProspect,
    };
  });

  return {
    message: 'Transfert effectué avec succès.',
    ...result,
  };
}

}
