import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CalendarService {
  constructor(private prisma: PrismaService) {}

  async getEvents(from?: string, to?: string, regionId?: number) {
    const fromDate = from ? new Date(from) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const toDate = to ? new Date(to) : new Date(new Date().setMonth(new Date().getMonth() + 3));

    const [matches, activities, teamEvents] = await Promise.all([
      this.prisma.match.findMany({
        where: { scheduledAt: { gte: fromDate, lte: toDate } },
        include: {
          homeTeam: { include: { club: true } },
          awayTeam: { include: { club: true } },
          group: { include: { competition: true } },
        },
      }),
      this.prisma.activity.findMany({
        where: {
          startDate: { lte: toDate },
          endDate: { gte: fromDate },
          ...(regionId ? { regionId } : {}),
        },
      }),
      this.prisma.teamEvent.findMany({
        where: { startAt: { gte: fromDate, lte: toDate } },
        include: { team: true },
      }),
    ]);

    const events = [
      ...matches.map((m) => ({
        source: 'match',
        id: m.id,
        title: `${m.homeTeam.club.name} - ${m.awayTeam.club.name}`,
        competition: m.group.competition.name,
        date: m.scheduledAt,
        location: m.venue,
      })),
      ...activities.map((a) => ({
        source: 'activity',
        id: a.id,
        title: a.title,
        type: a.type,
        date: a.startDate,
        endDate: a.endDate,
      })),
      ...teamEvents.map((e) => ({
        source: 'team_event',
        id: e.id,
        title: `${e.team.name} - ${e.type}`,
        date: e.startAt,
        location: e.location,
      })),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return events;
  }
}
