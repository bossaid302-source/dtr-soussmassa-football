import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CompetitionType } from '@prisma/client';

@Injectable()
export class CompetitionsService {
  constructor(private prisma: PrismaService) {}

  // --------- Competitions ---------

  findAll() {
    return this.prisma.competition.findMany({
      include: { season: true, groups: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const competition = await this.prisma.competition.findUnique({
      where: { id },
      include: { season: true, groups: { include: { teams: { include: { club: true } } } } },
    });
    if (!competition) throw new NotFoundException('المنافسة غير موجودة');
    return competition;
  }

  create(data: { seasonId: number; name: string; type: CompetitionType; category: string }) {
    return this.prisma.competition.create({ data });
  }

  async update(
    id: number,
    data: Partial<{ name: string; type: CompetitionType; category: string; status: string; seasonId: number }>,
  ) {
    await this.findOne(id);
    return this.prisma.competition.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.competition.delete({ where: { id } });
  }

  // --------- Groups ---------

  createGroup(competitionId: number, name: string) {
    return this.prisma.competitionGroup.create({ data: { competitionId, name } });
  }

  async findGroup(groupId: number) {
    const group = await this.prisma.competitionGroup.findUnique({
      where: { id: groupId },
      include: { teams: { include: { club: true } } },
    });
    if (!group) throw new NotFoundException('المجموعة غير موجودة');
    return group;
  }

  async updateGroup(groupId: number, name: string) {
    await this.findGroup(groupId);
    return this.prisma.competitionGroup.update({ where: { id: groupId }, data: { name } });
  }

  async removeGroup(groupId: number) {
    await this.findGroup(groupId);
    return this.prisma.competitionGroup.delete({ where: { id: groupId } });
  }

  async findGroupMatches(groupId: number) {
    return this.prisma.match.findMany({
      where: { groupId },
      include: {
        homeTeam: { include: { club: true } },
        awayTeam: { include: { club: true } },
        result: true,
      },
      orderBy: [{ matchday: 'asc' }, { scheduledAt: 'asc' }],
    });
  }

  addTeamToGroup(groupId: number, clubId: number) {
    return this.prisma.teamInCompetition.create({ data: { groupId, clubId } });
  }

  async removeTeamFromGroup(teamId: number) {
    const team = await this.prisma.teamInCompetition.findUnique({ where: { id: teamId } });
    if (!team) throw new NotFoundException('الفريق غير موجود في هذه المجموعة');
    await this.prisma.standing.deleteMany({ where: { teamId } });
    await this.prisma.teamInCompetition.delete({ where: { id: teamId } });
    return this.recalculateStandings(team.groupId);
  }

  // --------- Round-robin match generation ---------

  async generateMatches(groupId: number, startDate: Date, intervalDays: number = 7) {
    const group = await this.findGroup(groupId);
    const teams = group.teams;
    if (teams.length < 2) {
      throw new Error('يجب أن تحتوي المجموعة على فريقين على الأقل');
    }

    // حذف المباريات السابقة في هذه المجموعة
    await this.prisma.matchResult.deleteMany({ where: { match: { groupId } } });
    await this.prisma.match.deleteMany({ where: { groupId } });

    const n = teams.length;
    const isOdd = n % 2 !== 0;
    const teamIds = teams.map((t) => t.id);
    if (isOdd) teamIds.push(-1); // dummy for bye

    const rounds: [number, number][][] = [];
    const totalRounds = n - 1; // double round-robin: (n-1)*2 for home+away

    // دائرة واحدة ذهابًا
    for (let round = 0; round < totalRounds; round++) {
      const pairings: [number, number][] = [];
      for (let i = 0; i < teamIds.length / 2; i++) {
        const home = teamIds[i];
        const away = teamIds[teamIds.length - 1 - i];
        if (home !== -1 && away !== -1) {
          pairings.push([home, away]);
        }
      }
      rounds.push(pairings);
      // rotate keeping first fixed
      const last = teamIds.pop()!;
      teamIds.splice(1, 0, last);
    }

    // دائرة إياب (عكس المباريات)
    const secondLeg: [number, number][][] = [];
    for (const round of rounds) {
      secondLeg.push(round.map(([h, a]) => [a, h]));
    }
    const allRounds = [...rounds, ...secondLeg];

    const matches: any[] = [];
    for (let r = 0; r < allRounds.length; r++) {
      const matchDate = new Date(startDate.getTime() + r * intervalDays * 86400000);
      for (const [homeId, awayId] of allRounds[r]) {
        const match = await this.prisma.match.create({
          data: {
            groupId,
            homeTeamId: homeId,
            awayTeamId: awayId,
            matchday: r + 1,
            scheduledAt: matchDate,
          },
        });
        matches.push(match);
      }
    }

    return matches;
  }

  // --------- Matches ---------

  createMatch(data: {
    groupId: number;
    homeTeamId: number;
    awayTeamId: number;
    matchday: number;
    scheduledAt: Date;
    venue?: string;
    clientUuid?: string;
  }) {
    return this.prisma.match.create({ data });
  }

  async findMatch(id: number) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: { include: { club: true } },
        awayTeam: { include: { club: true } },
        result: true,
      },
    });
    if (!match) throw new NotFoundException('المقابلة غير موجودة');
    return match;
  }

  async updateMatch(id: number, data: Partial<{ scheduledAt: Date; venue: string; status: any; matchday: number }>) {
    const match = await this.prisma.match.findUnique({ where: { id } });
    if (!match) throw new NotFoundException('المقابلة غير موجودة');
    return this.prisma.match.update({ where: { id }, data });
  }

  async removeMatch(id: number) {
    const match = await this.prisma.match.findUnique({ where: { id } });
    if (!match) throw new NotFoundException('المقابلة غير موجودة');
    await this.prisma.matchResult.deleteMany({ where: { matchId: id } });
    await this.prisma.match.delete({ where: { id } });
    return this.recalculateStandings(match.groupId);
  }

  // --------- Results + Standings recalculation ---------

  async setResult(
    matchId: number,
    data: { homeScore: number; awayScore: number; referee?: string; notes?: string; enteredBy?: number },
  ) {
    const match = await this.prisma.match.findUnique({ where: { id: matchId } });
    if (!match) throw new NotFoundException('المقابلة غير موجودة');

    const result = await this.prisma.matchResult.upsert({
      where: { matchId },
      create: { matchId, ...data },
      update: data,
    });

    await this.prisma.match.update({ where: { id: matchId }, data: { status: 'JOUEE' } });
    await this.recalculateStandings(match.groupId);
    return result;
  }

  async removeResult(matchId: number) {
    const match = await this.prisma.match.findUnique({ where: { id: matchId } });
    if (!match) throw new NotFoundException('المقابلة غير موجودة');
    await this.prisma.matchResult.deleteMany({ where: { matchId } });
    await this.prisma.match.update({ where: { id: matchId }, data: { status: 'PROGRAMMEE' } });
    return this.recalculateStandings(match.groupId);
  }

  async recalculateStandings(groupId: number) {
    const teams = await this.prisma.teamInCompetition.findMany({ where: { groupId } });
    const matches = await this.prisma.match.findMany({
      where: { groupId, status: 'JOUEE' },
      include: { result: true },
    });

    const stats: Record<number, any> = {};
    for (const team of teams) {
      stats[team.id] = {
        teamId: team.id,
        played: 0,
        won: 0,
        draw: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
      };
    }

    for (const match of matches) {
      if (!match.result) continue;
      const home = stats[match.homeTeamId];
      const away = stats[match.awayTeamId];
      if (!home || !away) continue;
      const { homeScore, awayScore } = match.result;

      home.played += 1;
      away.played += 1;
      home.goalsFor += homeScore;
      home.goalsAgainst += awayScore;
      away.goalsFor += awayScore;
      away.goalsAgainst += homeScore;

      if (homeScore > awayScore) {
        home.won += 1;
        home.points += 3;
        away.lost += 1;
      } else if (homeScore < awayScore) {
        away.won += 1;
        away.points += 3;
        home.lost += 1;
      } else {
        home.draw += 1;
        away.draw += 1;
        home.points += 1;
        away.points += 1;
      }
    }

    const ranked = Object.values(stats).sort(
      (a: any, b: any) =>
        b.points - a.points || b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst),
    );

    for (let i = 0; i < ranked.length; i++) {
      const s: any = ranked[i];
      await this.prisma.standing.upsert({
        where: { groupId_teamId: { groupId, teamId: s.teamId } },
        create: { groupId, teamId: s.teamId, ...s, rank: i + 1 },
        update: { ...s, rank: i + 1 },
      });
    }

    // إزالة أي سجلات ترتيب يتيمة (فرق حُذفت من المجموعة)
    const activeTeamIds = teams.map((t) => t.id);
    await this.prisma.standing.deleteMany({
      where: { groupId, teamId: { notIn: activeTeamIds.length ? activeTeamIds : [-1] } },
    });

    return this.prisma.standing.findMany({
      where: { groupId },
      include: { team: { include: { club: true } } },
      orderBy: { rank: 'asc' },
    });
  }

  getStandings(groupId: number) {
    return this.prisma.standing.findMany({
      where: { groupId },
      include: { team: { include: { club: true } } },
      orderBy: { rank: 'asc' },
    });
  }
}
