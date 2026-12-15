
import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { AssignMemberDto } from './dto/assign-member.dto.js';

import { AuthGuard } from '@nestjs/passport';

import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

import { CreateTeamDto } from './dto/create-team.dto.js';
import { TeamsService } from './teams.service.js';

@Controller('teams')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class TeamsController {
  constructor(
    private readonly teamsService: TeamsService,
  ) {}

  @Post()
  async create(@Body() createTeamDto: CreateTeamDto) {
    return this.teamsService.create(createTeamDto);
  }

  @Get()
  async findAll() {
    return this.teamsService.findAll();
  }


    @Post(':id/members')
    async assignMember(
    @Param('id') teamId: string,
    @Body() assignMemberDto: AssignMemberDto,
    ) {
    return this.teamsService.assignMember(
        teamId,
        assignMemberDto,
    );
    }


@Get(':id/members')
async findMembers(
  @Param('id') teamId: string,
) {
  return this.teamsService.findMembers(teamId);
}


@Delete(':id/members/:userId')
async removeMember(
  @Param('id') teamId: string,
  @Param('userId') userId: string,
) {
  return this.teamsService.removeMember(
    teamId,
    userId,
  );
}

}
