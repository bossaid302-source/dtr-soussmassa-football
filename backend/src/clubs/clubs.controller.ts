import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClubsService } from './clubs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';
import { RegionScopeGuard } from '../auth/region-scope.guard';
import { RegionScoped } from '../auth/region-scoped.decorator';

@Controller('clubs')
export class ClubsController {
  constructor(private clubsService: ClubsService) {}

  @Get()
  findAll(@Query('regionId') regionId?: string) {
    return this.clubsService.findAll(regionId ? Number(regionId) : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clubsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, RegionScopeGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE, RoleName.COORDINATEUR_REGIONAL)
  @RegionScoped('club')
  @Post()
  create(@Body() body: { name: string; regionId: number; logoUrl?: string; contact?: string }) {
    return this.clubsService.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, RegionScopeGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE, RoleName.COORDINATEUR_REGIONAL)
  @RegionScoped('club')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.clubsService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, RegionScopeGuard)
  @Roles(RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE, RoleName.COORDINATEUR_REGIONAL)
  @RegionScoped('club')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clubsService.remove(id);
  }
}
