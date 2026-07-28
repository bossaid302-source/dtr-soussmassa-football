import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService) {}

  findAll(regionId?: number, type?: string) {
    return this.prisma.activity.findMany({
      where: {
        regionId,
        type,
      },
      include: { region: true, participants: true },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: number) {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
      include: { region: true, participants: true },
    });
    if (!activity) throw new NotFoundException("النشاط غير موجود");
    return activity;
  }

  create(data: {
    title: string;
    type: string;
    regionId?: number;
    startDate: Date;
    endDate: Date;
    description?: string;
  }) {
    return this.prisma.activity.create({ data });
  }

  async update(
    id: number,
    data: Partial<{
      title: string;
      type: string;
      regionId: number;
      startDate: Date;
      endDate: Date;
      description: string;
      status: string;
    }>,
  ) {
    await this.findOne(id);
    return this.prisma.activity.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.activityParticipant.deleteMany({ where: { activityId: id } });
    return this.prisma.activity.delete({ where: { id } });
  }

  async addParticipant(activityId: number, participantType: string, participantId: number) {
    await this.findOne(activityId);
    return this.prisma.activityParticipant.create({
      data: { activityId, participantType, participantId },
    });
  }

  async removeParticipant(activityId: number, participantId: number) {
    const participant = await this.prisma.activityParticipant.findUnique({
      where: { id: participantId },
    });
    if (!participant || participant.activityId !== activityId) {
      throw new NotFoundException('المشارك غير موجود في هذا النشاط');
    }
    return this.prisma.activityParticipant.delete({ where: { id: participantId } });
  }
}
