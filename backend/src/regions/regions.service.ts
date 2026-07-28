import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RegionsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.region.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: number) {
    const region = await this.prisma.region.findUnique({
      where: { id },
      include: { clubs: true },
    });
    if (!region) throw new NotFoundException('الإقليم غير موجود');
    return region;
  }

  create(name: string) {
    return this.prisma.region.create({ data: { name } });
  }

  async update(id: number, name: string) {
    await this.findOne(id);
    return this.prisma.region.update({ where: { id }, data: { name } });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.region.delete({ where: { id } });
  }
}
