import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CompetitionsService } from './competitions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';

const MANAGE_ROLES = [RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE];
const RESULT_ENTRY_ROLES = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
  RoleName.ENTRAINEUR,
];

@Controller()
export class CompetitionsController {
  constructor(private competitionsService: CompetitionsService) {}

  // --------- Competitions ---------

  @Get('competitions')
  findAll() {
    return this.competitionsService.findAll();
  }

  @Get('competitions/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('competitions')
  create(@Body() body: any) {
    return this.competitionsService.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Put('competitions/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.competitionsService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete('competitions/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.remove(id);
  }

  // --------- Groups ---------

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('competitions/:id/groups')
  createGroup(@Param('id', ParseIntPipe) id: number, @Body('name') name: string) {
    return this.competitionsService.createGroup(id, name);
  }

  @Get('groups/:groupId')
  findGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.findGroup(groupId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Put('groups/:groupId')
  updateGroup(@Param('groupId', ParseIntPipe) groupId: number, @Body('name') name: string) {
    return this.competitionsService.updateGroup(groupId, name);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete('groups/:groupId')
  removeGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.removeGroup(groupId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('groups/:groupId/teams')
  addTeam(@Param('groupId', ParseIntPipe) groupId: number, @Body('clubId', ParseIntPipe) clubId: number) {
    return this.competitionsService.addTeamToGroup(groupId, clubId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete('teams/:teamId')
  removeTeam(@Param('teamId', ParseIntPipe) teamId: number) {
    return this.competitionsService.removeTeamFromGroup(teamId);
  }

  @Get('groups/:groupId/matches')
  findMatches(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.findGroupMatches(groupId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('groups/:groupId/generate-matches')
  generateMatches(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Body('startDate') startDate: string,
    @Body('intervalDays') intervalDays: number = 7,
  ) {
    return this.competitionsService.generateMatches(groupId, new Date(startDate), intervalDays);
  }

  @Get('groups/:groupId/standings')
  getStandings(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.getStandings(groupId);
  }

  // --------- Matches ---------

  @Get('matches/:id')
  findMatch(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.findMatch(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('matches')
  createMatch(@Body() body: any) {
    return this.competitionsService.createMatch({
      ...body,
      scheduledAt: new Date(body.scheduledAt),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Put('matches/:id')
  updateMatch(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.competitionsService.updateMatch(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete('matches/:id')
  removeMatch(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.removeMatch(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...RESULT_ENTRY_ROLES)
  @Post('matches/:id/result')
  setResult(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.competitionsService.setResult(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...RESULT_ENTRY_ROLES)
  @Delete('matches/:id/result')
  removeResult(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.removeResult(id);
  }
}
