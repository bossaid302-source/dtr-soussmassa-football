import { Body, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MediaService } from './media.service';

const UPLOADS_DIR = join(__dirname, '..', '..', 'uploads');

@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaLocalController {
  constructor(private mediaService: MediaService) {}

  @Post('upload-file')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: any,
    @Body('ownerType') ownerType: string,
    @Body('ownerId') ownerId: string,
    @Body('uploadedById') uploadedById: string,
  ) {
    if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true });
    const ext = file.originalname?.includes('.') ? file.originalname.split('.').pop() : 'bin';
    const filename = `${uuidv4()}.${ext}`;
    writeFileSync(join(UPLOADS_DIR, filename), file.buffer);

    const fileUrl = `/uploads/${filename}`;
    const fileType = file.mimetype?.startsWith('image/')
      ? 'image'
      : file.mimetype?.startsWith('video/')
        ? 'video'
        : file.mimetype?.includes('pdf') || ext === 'pdf'
          ? 'pdf'
          : ext === 'xlsx'
            ? 'xlsx'
            : 'docx';
    return this.mediaService.registerUpload({
      ownerType,
      ownerId: Number(ownerId),
      fileType,
      fileUrl,
      uploadedById: Number(uploadedById),
    });
  }
}
