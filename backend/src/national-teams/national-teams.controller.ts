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
import { NationalTeamsService } from './national-teams.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';
import { TeamScopeGuard } from '../auth/team-scope.guard';
import { TeamScoped } from '../auth/team-scoped.decorator';

const ADMIN_ROLES = [RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE];

const MANAGE_ROLES = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
  RoleName.ENTRAINEUR,
];

@Controller('national-teams')
export class NationalTeamsController {
  constructor(private nationalTeamsService: NationalTeamsService) {}

  @Get()
  findAll(@Query('gender') gender?: string, @Query('ageCategory') ageCategory?: string) {
    return this.nationalTeamsService.findAll(gender, ageCategory);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.nationalTeamsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Post()
  create(@Body() body: any) {
    return this.nationalTeamsService.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.nationalTeamsService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.nationalTeamsService.remove(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeam')
  @Post(':id/players')
  addPlayer(@Param('id', ParseIntPipe) id: number, @Body('playerId', ParseIntPipe) playerId: number) {
    return this.nationalTeamsService.addPlayer(id, playerId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeam')
  @Put(':id/players/:playerId')
  updatePlayerStatus(
    @Param('id', ParseIntPipe) id: number,
    @Param('playerId', ParseIntPipe) playerId: number,
    @Body('status') status: string,
  ) {
    return this.nationalTeamsService.updatePlayerStatus(id, playerId, status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeam')
  @Delete(':id/players/:playerId')
  removePlayer(
    @Param('id', ParseIntPipe) id: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.nationalTeamsService.removePlayer(id, playerId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Post(':id/staff')
  addStaff(@Param('id', ParseIntPipe) id: number, @Body() body: { userId: number; roleInTeam: string }) {
    return this.nationalTeamsService.addStaff(id, body.userId, body.roleInTeam);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Delete(':id/staff/:staffId')
  removeStaff(@Param('id', ParseIntPipe) id: number, @Param('staffId', ParseIntPipe) staffId: number) {
    return this.nationalTeamsService.removeStaff(id, staffId);
  }

  @Get(':id/events')
  listEvents(@Param('id', ParseIntPipe) id: number) {
    return this.nationalTeamsService.listEvents(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeam')
  @Post(':id/events')
  createEvent(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.nationalTeamsService.createEvent(id, {
      ...body,
      startAt: new Date(body.startAt),
      endAt: body.endAt ? new Date(body.endAt) : undefined,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeamEvent')
  @Put('events/:eventId')
  updateEvent(@Param('eventId', ParseIntPipe) eventId: number, @Body() body: any) {
    const data: any = { ...body };
    if (body.startAt) data.startAt = new Date(body.startAt);
    if (body.endAt) data.endAt = new Date(body.endAt);
    return this.nationalTeamsService.updateEvent(eventId, data);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeamEvent')
  @Delete('events/:eventId')
  removeEvent(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.nationalTeamsService.removeEvent(eventId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeamEvent')
  @Post('events/:eventId/attendance')
  setAttendance(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() body: { personType: string; personId: number; present: boolean },
  ) {
    return this.nationalTeamsService.setAttendance(
      eventId,
      body.personType,
      body.personId,
      body.present,
    );
  }

  @Get('events/:eventId/attendance')
  listAttendance(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.nationalTeamsService.listAttendance(eventId);
  }

  @Get(':id/development-programs')
  listPrograms(@Param('id', ParseIntPipe) id: number) {
    return this.nationalTeamsService.listPrograms(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, TeamScopeGuard)
  @Roles(...MANAGE_ROLES)
  @TeamScoped('nationalTeam')
  @Post(':id/development-programs')
  createProgram(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.nationalTeamsService.createProgram(id, {
      ...body,
      periodStart: new Date(body.periodStart),
      periodEnd: new Date(body.periodEnd),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Put('development-programs/:programId')
  updateProgram(@Param('programId', ParseIntPipe) programId: number, @Body() body: any) {
    const data: any = { ...body };
    if (body.periodStart) data.periodStart = new Date(body.periodStart);
    if (body.periodEnd) data.periodEnd = new Date(body.periodEnd);
    return this.nationalTeamsService.updateProgram(programId, data);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Delete('development-programs/:programId')
  removeProgram(@Param('programId', ParseIntPipe) programId: number) {
    return this.nationalTeamsService.removeProgram(programId);
  }
}
