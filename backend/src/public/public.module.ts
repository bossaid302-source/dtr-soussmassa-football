import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { CompetitionsModule } from '../competitions/competitions.module';
import { CalendarModule } from '../calendar/calendar.module';

@Module({
  imports: [CompetitionsModule, CalendarModule],
  controllers: [PublicController],
})
export class PublicModule {}
