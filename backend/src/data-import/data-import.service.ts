import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DataImportService {
  constructor(private prisma: PrismaService) {}

  async importPlayers(
    players: Array<{
      firstName: string;
      lastName: string;
      birthdate: string;
      gender?: string;
      position?: string;
      guardianContact?: string;
      regionId?: number;
      clubId?: number;
      status?: string;
    }>,
    discoveredById?: number,
  ) {
    const created: any[] = [];
    for (const p of players) {
      const player = await this.prisma.player.create({
        data: {
          firstName: p.firstName,
          lastName: p.lastName,
          birthdate: new Date(p.birthdate),
          gender: p.gender || 'M',
          position: p.position,
          guardianContact: p.guardianContact,
          regionId: p.regionId,
          clubId: p.clubId,
          status: p.status || 'en observation',
          discoveredById,
        },
      });
      created.push(player);
    }
    return { imported: created.length, players: created };
  }

  async importMatches(
    matches: Array<{
      groupId: number;
      homeTeamId: number;
      awayTeamId: number;
      matchday: number;
      scheduledAt: string;
      venue?: string;
      homeScore?: number;
      awayScore?: number;
    }>,
  ) {
    const created: any[] = [];
    for (const m of matches) {
      const match = await this.prisma.match.create({
        data: {
          groupId: m.groupId,
          homeTeamId: m.homeTeamId,
          awayTeamId: m.awayTeamId,
          matchday: m.matchday,
          scheduledAt: new Date(m.scheduledAt),
          venue: m.venue,
        },
      });
      if (m.homeScore !== undefined && m.awayScore !== undefined) {
        await this.prisma.matchResult.create({
          data: {
            matchId: match.id,
            homeScore: m.homeScore,
            awayScore: m.awayScore,
          },
        });
        await this.prisma.match.update({
          where: { id: match.id },
          data: { status: 'JOUEE' },
        });
      }
      created.push(match);
    }
    return { imported: created.length, matches: created };
  }

  async importCompetitions(
    competitions: Array<{
      name: string;
      category: string;
      type: string;
      seasonId: number;
      groups?: Array<{
        name: string;
        clubIds: number[];
      }>;
    }>,
  ) {
    const created: any[] = [];
    for (const c of competitions) {
      const comp = await this.prisma.competition.create({
        data: {
          name: c.name,
          category: c.category,
          type: c.type as any,
          seasonId: c.seasonId,
        },
      });
      if (c.groups) {
        for (const g of c.groups) {
          const group = await this.prisma.competitionGroup.create({
            data: { competitionId: comp.id, name: g.name },
          });
          for (const clubId of g.clubIds) {
            await this.prisma.teamInCompetition.create({
              data: { groupId: group.id, clubId },
            });
          }
        }
      }
      created.push(comp);
    }
    return { imported: created.length, competitions: created };
  }

  async importActivities(
    activities: Array<{
      title: string;
      type: string;
      startDate: string;
      endDate: string;
      regionId?: number;
      description?: string;
    }>,
  ) {
    const created: any[] = [];
    for (const a of activities) {
      const activity = await this.prisma.activity.create({
        data: {
          title: a.title,
          type: a.type,
          startDate: new Date(a.startDate),
          endDate: new Date(a.endDate),
          regionId: a.regionId,
          description: a.description,
        },
      });
      created.push(activity);
    }
    return { imported: created.length, activities: created };
  }
}
