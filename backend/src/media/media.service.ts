import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

/**
 * وحدة الوسائط: جدول موحّد (Polymorphic) لربط صور/فيديو/PDF بأي كيان
 * (لاعب، نشاط، مستند، مباراة، حدث منتخب...) عبر ownerType/ownerId.
 *
 * تدفق الرفع (Presigned URL محلي):
 * 1. العميل يطلب POST /media/upload-key { filename } فيحصل على { key, uploadUrl }.
 * 2. العميل يرفع الملف فعليًا إلى uploadUrl (تخزين محلي مؤقت قابل للاستبدال بـ S3/R2 لاحقًا
 *    دون تغيير عقد الـ API — فقط استبدال آلية توليد الرابط وتوقيعه).
 * 3. العميل يستدعي POST /media/upload لتسجيل الملف في القاعدة وربطه بالكيان المطلوب
 *    (ownerType + ownerId)، مع تحديث الحقول الخاصة (playerRefId/documentRefId) عند الاقتضاء.
 */
@Injectable()
export class MediaService {
  constructor(private prisma: PrismaService) {}

  generateUploadKey(originalFilename: string) {
    const safeName = originalFilename && originalFilename.includes('.') ? originalFilename : 'file';
    const ext = safeName.includes('.') ? safeName.split('.').pop() : '';
    const key = `uploads/${uuidv4()}${ext ? '.' + ext : ''}`;
    return {
      key,
      // رابط رفع محلي مؤقت (Placeholder قابل للاستبدال بـ presigned URL فعلي عند التكامل مع S3/R2)
      uploadUrl: `/media/local-upload/${encodeURIComponent(key)}`,
    };
  }

  async registerUpload(data: {
    ownerType: string;
    ownerId: number;
    fileType: string;
    fileUrl: string;
    thumbnailUrl?: string;
    uploadedById: number;
  }) {
    const createData: any = { ...data };
    if (data.ownerType === 'player') {
      createData.playerRefId = data.ownerId;
    } else if (data.ownerType === 'document') {
      createData.documentRefId = data.ownerId;
    }
    return this.prisma.mediaFile.create({ data: createData });
  }

  findByEntity(ownerType: string, ownerId: number) {
    return this.prisma.mediaFile.findMany({
      where: { ownerType, ownerId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const media = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('ملف الوسائط غير موجود');
    return media;
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.mediaFile.delete({ where: { id } });
  }
}
