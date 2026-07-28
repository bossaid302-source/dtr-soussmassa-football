import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function computeAgeCategory(birthdate: Date, referenceDate: Date = new Date()): string {
  const age =
    referenceDate.getFullYear() -
    birthdate.getFullYear() -
    (referenceDate.getMonth() < birthdate.getMonth() ||
    (referenceDate.getMonth() === birthdate.getMonth() && referenceDate.getDate() < birthdate.getDate())
      ? 1
      : 0);
  if (age <= 13) return 'U13';
  if (age <= 15) return 'U15';
  if (age <= 17) return 'U17';
  if (age <= 19) return 'U19';
  return 'SENIOR';
}

@Injectable()
export class PlayersService {
  constructor(private prisma: PrismaService) {}

  private withAgeCategory<T extends { birthdate: Date }>(player: T): T & { ageCategory: string } {
    return { ...player, ageCategory: computeAgeCategory(player.birthdate) };
  }

  async findAll(filters: {
    regionId?: number;
    clubId?: number;
    status?: string;
    gender?: string;
    ageCategory?: string;
  }) {
    const players = await this.prisma.player.findMany({
      where: {
        regionId: filters.regionId,
        clubId: filters.clubId,
        status: filters.status,
        gender: filters.gender,
      },
      include: { club: true, region: true, discoveredBy: true },
      orderBy: { createdAt: 'desc' },
    });
    const withCategory = players.map((p) => this.withAgeCategory(p));
    if (filters.ageCategory) {
      return withCategory.filter((p) => p.ageCategory === filters.ageCategory);
    }
    return withCategory;
  }

  async findOne(id: number) {
    const player = await this.prisma.player.findUnique({
      where: { id },
      include: {
        club: true,
        region: true,
        discoveredBy: true,
        evaluations: { include: { evaluator: true }, orderBy: { evalDate: 'desc' } },
        mediaFiles: true,
      },
    });
    if (!player) throw new NotFoundException('اللاعب غير موجود');
    return this.withAgeCategory(player);
  }

  create(data: {
    firstName: string;
    lastName: string;
    birthdate: Date;
    gender: string;
    clubId?: number;
    regionId?: number;
    position?: string;
    guardianContact?: string;
    discoveredById?: number;
    discoveryDate?: Date;
    notes?: string;
  }) {
    return this.prisma.player.create({ data });
  }

  async update(
    id: number,
    data: Partial<{
      status: string;
      notes: string;
      position: string;
      clubId: number;
      regionId: number;
      guardianContact: string;
    }>,
  ) {
    await this.findOne(id);
    return this.prisma.player.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.playerEvaluation.deleteMany({ where: { playerId: id } });
    await this.prisma.mediaFile.deleteMany({ where: { playerRefId: id } });
    await this.prisma.nationalTeamPlayer.deleteMany({ where: { playerId: id } });
    return this.prisma.player.delete({ where: { id } });
  }

  async addEvaluation(
    playerId: number,
    data: {
      evaluatorId: number;
      technicalScore: number;
      physicalScore: number;
      mentalScore: number;
      overallRating: number;
      comments?: string;
    },
  ) {
    await this.findOne(playerId);
    return this.prisma.playerEvaluation.create({ data: { playerId, ...data } });
  }

  async removeEvaluation(playerId: number, evaluationId: number) {
    const evaluation = await this.prisma.playerEvaluation.findUnique({ where: { id: evaluationId } });
    if (!evaluation || evaluation.playerId !== playerId) {
      throw new NotFoundException('التقييم غير موجود لهذا اللاعب');
    }
    return this.prisma.playerEvaluation.delete({ where: { id: evaluationId } });
  }

  async addMedia(
    playerId: number,
    data: { fileType: string; fileUrl: string; thumbnailUrl?: string; uploadedById: number },
  ) {
    await this.findOne(playerId);
    return this.prisma.mediaFile.create({
      data: { ownerType: 'player', ownerId: playerId, playerRefId: playerId, ...data },
    });
  }
}
