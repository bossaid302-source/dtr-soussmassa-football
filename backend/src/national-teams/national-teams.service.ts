import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NationalTeamsService {
  constructor(private prisma: PrismaService) {}

  findAll(gender?: string, ageCategory?: string) {
    return this.prisma.nationalTeam.findMany({
      where: { gender, ageCategory },
      orderBy: [{ gender: 'asc' }, { ageCategory: 'asc' }],
    });
  }

  async findOne(id: number) {
    const team = await this.prisma.nationalTeam.findUnique({
      where: { id },
      include: {
        players: { include: { player: true } },
        staff: { include: { user: true } },
        events: { orderBy: { startAt: 'desc' } },
        programs: true,
      },
    });
    if (!team) throw new NotFoundException('المنتخب غير موجود');
    return team;
  }

  create(data: { gender: string; ageCategory: string; name: string }) {
    return this.prisma.nationalTeam.create({ data });
  }

  async update(id: number, data: Partial<{ name: string; ageCategory: string }>) {
    await this.findOne(id);
    return this.prisma.nationalTeam.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    const events = await this.prisma.teamEvent.findMany({ where: { teamId: id } });
    for (const event of events) {
      await this.prisma.teamEventAttendance.deleteMany({ where: { eventId: event.id } });
    }
    await this.prisma.teamEvent.deleteMany({ where: { teamId: id } });
    await this.prisma.developmentProgram.deleteMany({ where: { teamId: id } });
    await this.prisma.nationalTeamStaff.deleteMany({ where: { teamId: id } });
    await this.prisma.nationalTeamPlayer.deleteMany({ where: { teamId: id } });
    return this.prisma.nationalTeam.delete({ where: { id } });
  }

  async addPlayer(teamId: number, playerId: number) {
    await this.findOne(teamId);
    return this.prisma.nationalTeamPlayer.create({ data: { teamId, playerId } });
  }

  async updatePlayerStatus(teamId: number, playerId: number, status: string) {
    const link = await this.prisma.nationalTeamPlayer.findFirst({ where: { teamId, playerId } });
    if (!link) throw new NotFoundException('اللاعب غير مسجّل في هذا المنتخب');
    return this.prisma.nationalTeamPlayer.update({ where: { id: link.id }, data: { status } });
  }

  async removePlayer(teamId: number, playerId: number) {
    const link = await this.prisma.nationalTeamPlayer.findFirst({ where: { teamId, playerId } });
    if (!link) throw new NotFoundException('اللاعب غير مسجّل في هذا المنتخب');
    return this.prisma.nationalTeamPlayer.delete({ where: { id: link.id } });
  }

  async addStaff(teamId: number, userId: number, roleInTeam: string) {
    await this.findOne(teamId);
    return this.prisma.nationalTeamStaff.create({ data: { teamId, userId, roleInTeam } });
  }

  async removeStaff(teamId: number, staffId: number) {
    const staff = await this.prisma.nationalTeamStaff.findUnique({ where: { id: staffId } });
    if (!staff || staff.teamId !== teamId) {
      throw new NotFoundException('عضو الطاقم غير موجود في هذا المنتخب');
    }
    return this.prisma.nationalTeamStaff.delete({ where: { id: staffId } });
  }

  async createEvent(
    teamId: number,
    data: {
      type: string;
      startAt: Date;
      endAt?: Date;
      location?: string;
      opponent?: string;
      description?: string;
      clientUuid?: string;
    },
  ) {
    await this.findOne(teamId);
    return this.prisma.teamEvent.create({ data: { teamId, ...data } });
  }

  listEvents(teamId: number) {
    return this.prisma.teamEvent.findMany({
      where: { teamId },
      include: { attendance: true },
      orderBy: { startAt: 'desc' },
    });
  }

  async findEvent(eventId: number) {
    const event = await this.prisma.teamEvent.findUnique({
      where: { id: eventId },
      include: { attendance: true },
    });
    if (!event) throw new NotFoundException('الحدث غير موجود');
    return event;
  }

  async updateEvent(
    eventId: number,
    data: Partial<{
      type: string;
      startAt: Date;
      endAt: Date;
      location: string;
      opponent: string;
      description: string;
    }>,
  ) {
    await this.findEvent(eventId);
    return this.prisma.teamEvent.update({ where: { id: eventId }, data });
  }

  async removeEvent(eventId: number) {
    await this.findEvent(eventId);
    await this.prisma.teamEventAttendance.deleteMany({ where: { eventId } });
    return this.prisma.teamEvent.delete({ where: { id: eventId } });
  }

  async setAttendance(eventId: number, personType: string, personId: number, present: boolean) {
    await this.findEvent(eventId);
    return this.prisma.teamEventAttendance.create({
      data: { eventId, personType, personId, present },
    });
  }

  listAttendance(eventId: number) {
    return this.prisma.teamEventAttendance.findMany({ where: { eventId } });
  }

  async createProgram(
    teamId: number,
    data: { title: string; objectives?: string; periodStart: Date; periodEnd: Date },
  ) {
    await this.findOne(teamId);
    return this.prisma.developmentProgram.create({ data: { teamId, ...data } });
  }

  listPrograms(teamId: number) {
    return this.prisma.developmentProgram.findMany({ where: { teamId } });
  }

  async findProgram(programId: number) {
    const program = await this.prisma.developmentProgram.findUnique({ where: { id: programId } });
    if (!program) throw new NotFoundException('البرنامج غير موجود');
    return program;
  }

  async updateProgram(
    programId: number,
    data: Partial<{ title: string; objectives: string; periodStart: Date; periodEnd: Date }>,
  ) {
    await this.findProgram(programId);
    return this.prisma.developmentProgram.update({ where: { id: programId }, data });
  }

  async removeProgram(programId: number) {
    await this.findProgram(programId);
    return this.prisma.developmentProgram.delete({ where: { id: programId } });
  }
}
