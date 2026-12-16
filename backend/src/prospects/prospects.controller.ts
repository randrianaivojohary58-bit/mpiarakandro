
import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  Query,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request as ExpressRequest } from 'express';

import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CreateProspectDto } from './dto/create-prospect.dto.js';
import { ListProspectsDto } from './dto/list-prospects.dto.js';
import { TransferProspectDto } from './dto/transfer-prospect.dto.js';
import { ProspectsService } from './prospects.service.js';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    id: string;
    email: string;
    role: 'ADMIN' | 'MAILING_AGENT' | 'GOLD_CALLER';
  };
}

@Controller('prospects')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ProspectsController {
  constructor(
    private readonly prospectsService: ProspectsService,
  ) {}

  @Post()
  @Roles('MAILING_AGENT')
  async create(
    @Body() dto: CreateProspectDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.prospectsService.create(dto, req.user.id);
  }

  @Get()
  @Roles('ADMIN', 'MAILING_AGENT')
  async findAll(
    @Query() query: ListProspectsDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.prospectsService.findAll(
      query,
      req.user.id,
      req.user.role,
    );
  }

  @Patch(':id/transfer')
  @Roles('ADMIN', 'MAILING_AGENT')
  async transfer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransferProspectDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.prospectsService.transfer(
      id,
      dto,
      req.user.id,
      req.user.role as 'ADMIN' | 'MAILING_AGENT',
    );
  }
}
