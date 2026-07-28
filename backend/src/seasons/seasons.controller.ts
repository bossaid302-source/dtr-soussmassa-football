import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { SeasonsService } from './seasons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';

@Controller('seasons')
export class SeasonsController {
  constructor(private seasonsService: SeasonsService) {}

  @Get()
  findAll() {
    return this.seasonsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.seasonsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
  @Post()
  create(@Body() body: any) {
    return this.seasonsService.create({ ...body, startDate: new Date(body.startDate), endDate: new Date(body.endDate) });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    const data: any = { ...body };
    if (body.startDate) data.startDate = new Date(body.startDate);
    if (body.endDate) data.endDate = new Date(body.endDate);
    return this.seasonsService.update(id, data);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.seasonsService.remove(id);
  }
}
