import { Module } from '@nestjs/common';
import { PlayersService } from './players.service';
import { PlayersController } from './players.controller';
import { TeamScopeGuard } from '../auth/team-scope.guard';

@Module({
  controllers: [PlayersController],
  providers: [PlayersService, TeamScopeGuard],
  exports: [PlayersService],
})
export class PlayersModule {}
