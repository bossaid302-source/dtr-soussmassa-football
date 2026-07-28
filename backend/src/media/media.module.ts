import { Module } from '@nestjs/common';
import { MediaService } from './media.service';
import { MediaController } from './media.controller';
import { MediaLocalController } from './media-local.controller';

@Module({
  controllers: [MediaController, MediaLocalController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
