import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { RegionsService } from './regions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';
import { RegionScopeGuard } from '../auth/region-scope.guard';
import { RegionScoped } from '../auth/region-scoped.decorator';

@Controller('regions')
export class RegionsController {
  constructor(private regionsService: RegionsService) {}

  @Get()
  findAll() {
    return this.regionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.regionsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
  @Post()
  create(@Body('name') name: string) {
    return this.regionsService.create(name);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, RegionScopeGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE, RoleName.COORDINATEUR_REGIONAL)
  @RegionScoped('region')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body('name') name: string) {
    return this.regionsService.update(id, name);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.regionsService.remove(id);
  }
}
