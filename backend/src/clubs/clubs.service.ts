import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClubsService {
  constructor(private prisma: PrismaService) {}

  findAll(regionId?: number) {
    return this.prisma.club.findMany({
      where: regionId ? { regionId } : undefined,
      include: { region: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const club = await this.prisma.club.findUnique({
      where: { id },
      include: { region: true },
    });
    if (!club) throw new NotFoundException('النادي غير موجود');
    return club;
  }

  create(data: { name: string; regionId: number; logoUrl?: string; contact?: string }) {
    return this.prisma.club.create({ data });
  }

  async update(id: number, data: Partial<{ name: string; regionId: number; logoUrl: string; contact: string }>) {
    await this.findOne(id);
    return this.prisma.club.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.club.delete({ where: { id } });
  }
}
