import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { SyncService } from './sync.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('sync')
export class SyncController {
  constructor(private syncService: SyncService) {}

  @Get('pull')
  pull(@Query('since') since?: string) {
    return this.syncService.pull(since);
  }

  @Post('push')
  push(@Body('operations') operations: any[]) {
    return this.syncService.push(operations || []);
  }
}
