import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RoleName } from '@prisma/client';

/**
 * أي endpoint هنا يربط ملفًا بأي كيان بشكل عام (بدون فحص نطاق فريق/إقليم محدد)،
 * لذا يُقيَّد التسجيل/الحذف بالأدوار الإدارية والمدرب (ENTRAINEUR) الذي قد يحتاج رفع
 * صور/وثائق لأنشطة أو مباريات يشارك فيها. القراءة تتطلب مصادقة فقط.
 */
const MANAGE_ROLES = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
  RoleName.ENTRAINEUR,
];

@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Get()
  findByEntity(@Query('ownerType') ownerType: string, @Query('ownerId') ownerId: string) {
    return this.mediaService.findByEntity(ownerType, Number(ownerId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mediaService.findOne(id);
  }

  @Post('upload-key')
  generateUploadKey(@Body('filename') filename: string) {
    return this.mediaService.generateUploadKey(filename);
  }

  @UseGuards(RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post('upload')
  registerUpload(@Body() body: any) {
    return this.mediaService.registerUpload(body);
  }

  @UseGuards(RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mediaService.remove(id);
  }
}
