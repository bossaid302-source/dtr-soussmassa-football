import { Controller, Get, Query } from '@nestjs/common';
import { CalendarService } from './calendar.service';

@Controller('calendar')
export class CalendarController {
  constructor(private calendarService: CalendarService) {}

  @Get()
  getEvents(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('region') region?: string,
  ) {
    return this.calendarService.getEvents(from, to, region ? Number(region) : undefined);
  }
}
