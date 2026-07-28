import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CompetitionsService } from '../competitions/competitions.service';
import { CalendarService } from '../calendar/calendar.service';

/**
 * وحدة العرض العام (قراءة فقط) للأندية - بلا حاجة لمصادقة.
 * تعرض فقط بيانات المنافسات/الترتيب/التقويم العامة دون بيانات حساسة
 * (لا تشمل: اللاعبين الواعدين، المستندات الإدارية، بيانات المستخدمين).
 */
@Controller('public')
export class PublicController {
  constructor(
    private competitionsService: CompetitionsService,
    private calendarService: CalendarService,
  ) {}

  @Get('competitions')
  competitions() {
    return this.competitionsService.findAll();
  }

  @Get('competitions/:id')
  competitionDetail(@Param('id', ParseIntPipe) id: number) {
    return this.competitionsService.findOne(id);
  }

  @Get('groups/:groupId/standings')
  standings(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.getStandings(groupId);
  }

  @Get('groups/:groupId/matches')
  matches(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.competitionsService.findGroupMatches(groupId);
  }

  @Get('calendar')
  calendar() {
    return this.calendarService.getEvents();
  }
}
