import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SeasonsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.season.findMany({ orderBy: { startDate: 'desc' }, include: { _count: { select: { competitions: true } } } });
  }

  async findOne(id: number) {
    const season = await this.prisma.season.findUnique({ where: { id }, include: { competitions: true } });
    if (!season) throw new NotFoundException('الموسم غير موجود');
    return season;
  }

  create(data: { label: string; startDate: Date; endDate: Date }) {
    return this.prisma.season.create({ data });
  }

  async update(id: number, data: Partial<{ label: string; startDate: Date; endDate: Date }>) {
    await this.findOne(id);
    return this.prisma.season.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.season.delete({ where: { id } });
  }
}
