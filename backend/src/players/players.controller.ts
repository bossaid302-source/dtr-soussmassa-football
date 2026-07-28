import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PlayersService } from './players.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';
import { TeamScopeGuard } from '../auth/team-scope.guard';
import { TeamScoped } from '../auth/team-scoped.decorator';

const MANAGE_ROLES = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
  RoleName.ENTRAINEUR,
];

const ADMIN_ROLES = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
];

@Controller('players')
export class PlayersController {
  constructor(private playersService: PlayersService) {}

  @Get()
  findAll(
    @Query('regionId') regionId?: string,
    @Query('clubId') clubId?: string,
    @Query('status') status?: string,
    @Query('gender') gender?: string,
    @Query('ageCategory') ageCategory?: string,
  ) {
    return this.playersService.findAll({
      regionId: regionId ? Number(regionId) : undefined,
      clubId: clubId ? Number(clubId) : undefined,
      status,
      gender,
      ageCategory,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('club')
  @Post()
  create(@Body() body: any) {
    return this.playersService.create({
      ...body,
      birthdate: new Date(body.birthdate),
      discoveryDate: body.discoveryDate ? new Date(body.discoveryDate) : undefined,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('club')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.playersService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.remove(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('club')
  @Post(':id/evaluations')
  addEvaluation(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.playersService.addEvaluation(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Delete(':id/evaluations/:evaluationId')
  removeEvaluation(
    @Param('id', ParseIntPipe) id: number,
    @Param('evaluationId', ParseIntPipe) evaluationId: number,
  ) {
    return this.playersService.removeEvaluation(id, evaluationId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('club')
  @Post(':id/media')
  addMedia(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.playersService.addMedia(id, body);
  }
}
