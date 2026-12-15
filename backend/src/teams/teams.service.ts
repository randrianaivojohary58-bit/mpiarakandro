
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTeamDto } from './dto/create-team.dto.js';
import { AssignMemberDto } from './dto/assign-member.dto.js';

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(createTeamDto: CreateTeamDto) {
    const code = createTeamDto.code.trim().toUpperCase();

    const existingTeam = await this.prisma.team.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existingTeam) {
      throw new ConflictException(
        'Ce code d’équipe est déjà utilisé.',
      );
    }

    try {
      const team = await this.prisma.team.create({
        data: {
          name: createTeamDto.name.trim(),
          code,
          description: createTeamDto.description?.trim(),
        },
      });

      return {
        message: 'Équipe créée avec succès.',
        team,
      };
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Ce code d’équipe est déjà utilisé.',
        );
      }

      throw error;
    }
  }


async findAll() {
  const teams = await this.prisma.team.findMany({
    include: {
      _count: {
        select: {
          memberships: {
            where: {
              endedAt: null,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  return {
    total: teams.length,
    teams: teams.map((team) => ({
      id: team.id,
      name: team.name,
      code: team.code,
      description: team.description,
      isActive: team.isActive,
      totalMembers: team._count.memberships,
      createdAt: team.createdAt,
    })),
  };
}



async assignMember(
  teamId: string,
  assignMemberDto: AssignMemberDto,
) {
  return this.prisma.$transaction(async (tx) => {
    // Vérifier l'existence de l'équipe
    const team = await tx.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Équipe introuvable.');
    }

    if (!team.isActive) {
      throw new BadRequestException(
        'Cette équipe est désactivée.',
      );
    }

    // Vérifier l'existence et le statut de l'agent
    const user = await tx.user.findUnique({
      where: { id: assignMemberDto.userId },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new NotFoundException(
        'Agent introuvable ou compte inactif.',
      );
    }

    if (
      user.role !== 'MAILING_AGENT' &&
      user.role !== 'GOLD_CALLER'
    ) {
      throw new BadRequestException(
        'Seuls les agents Mailing et Gold Caller peuvent être affectés.',
      );
    }

    // Vérifier si l'agent appartient déjà à une équipe active
    const existingMembership =
      await tx.teamMembership.findFirst({
        where: {
          userId: user.id,
          endedAt: null,
        },
      });

    if (existingMembership) {
      throw new ConflictException(
        'Cet agent appartient déjà à une équipe.',
      );
    }

    // Récupérer les membres actifs de l'équipe
    const members = await tx.teamMembership.findMany({
      where: {
        teamId: team.id,
        endedAt: null,
      },
      include: {
        user: {
          select: {
            role: true,
          },
        },
      },
    });

    const roleCount = members.filter(
      (member) => member.user.role === user.role,
    ).length;

    const maximum =
      user.role === 'MAILING_AGENT' ? 2 : 1;

    if (roleCount >= maximum) {
      throw new ConflictException(
        `Cette équipe possède déjà le maximum autorisé de ${maximum} agent(s) pour ce rôle.`,
      );
    }

    // Enregistrer l'affectation
    const membership = await tx.teamMembership.create({
      data: {
        userId: user.id,
        teamId: team.id,
        isPrimary: true,
        startedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return {
      message: 'Agent affecté à l’équipe avec succès.',
      membership,
    };
  });
}


async findMembers(teamId: string) {
  const team = await this.prisma.team.findUnique({
    where: { id: teamId },
    include: {
      memberships: {
        where: {
          endedAt: null,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
              status: true,
            },
          },
        },
        orderBy: {
          startedAt: 'asc',
        },
      },
    },
  });

  if (!team) {
    throw new NotFoundException('Équipe introuvable.');
  }

  return {
    team: {
      id: team.id,
      name: team.name,
      code: team.code,
    },
    totalMembers: team.memberships.length,
    members: team.memberships.map((membership) => ({
      membershipId: membership.id,
      startedAt: membership.startedAt,
      user: membership.user,
    })),
  };
}


async removeMember(
  teamId: string,
  userId: string,
) {
  const membership = await this.prisma.teamMembership.findFirst({
    where: {
      teamId,
      userId,
      endedAt: null,
    },
  });

  if (!membership) {
    throw new NotFoundException(
      'Affectation active introuvable.',
    );
  }

  await this.prisma.teamMembership.update({
    where: {
      id: membership.id,
    },
    data: {
      endedAt: new Date(),
    },
  });

  return {
    message: 'Agent retiré de l’équipe avec succès.',
  };
}


}
