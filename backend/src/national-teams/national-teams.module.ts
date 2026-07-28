import { Module } from '@nestjs/common';
import { NationalTeamsService } from './national-teams.service';
import { NationalTeamsController } from './national-teams.controller';
import { TeamScopeGuard } from '../auth/team-scope.guard';

@Module({
  controllers: [NationalTeamsController],
  providers: [NationalTeamsService, TeamScopeGuard],
  exports: [NationalTeamsService],
})
export class NationalTeamsModule {}
