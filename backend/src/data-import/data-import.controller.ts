import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { DataImportService } from './data-import.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
@Controller('import')
export class DataImportController {
  constructor(private service: DataImportService) {}

  @Post('players')
  importPlayers(@Body() body: { players: any[] }, @Req() req: any) {
    return this.service.importPlayers(body.players, req.user?.userId);
  }

  @Post('matches')
  importMatches(@Body() body: { matches: any[] }) {
    return this.service.importMatches(body.matches);
  }

  @Post('competitions')
  importCompetitions(@Body() body: { competitions: any[] }) {
    return this.service.importCompetitions(body.competitions);
  }

  @Post('activities')
  importActivities(@Body() body: { activities: any[] }) {
    return this.service.importActivities(body.activities);
  }
}
