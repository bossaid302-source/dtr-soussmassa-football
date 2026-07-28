import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export const DOCUMENT_ADMIN_ROLES: RoleName[] = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
];

export interface RequestUser {
  userId: number;
  role: RoleName;
}

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * يتحقق مما إذا كان بإمكان المستخدم الحالي رؤية مستندات السرية "interne".
   * الأدوار الإدارية فقط (رئيس اللجنة/المستشارون/المنسقون الإقليميون) يمكنها ذلك،
   * أما بقية الأدوار (مثل ENTRAINEUR أو CLUB_VIEWER) فتقتصر رؤيتها على السرية "public".
   */
  private canViewConfidential(user?: RequestUser): boolean {
    return !!user && DOCUMENT_ADMIN_ROLES.includes(user.role);
  }

  findAll(
    filters: { docType?: string; confidentiality?: string; relatedEntityType?: string; relatedEntityId?: number },
    user?: RequestUser,
  ) {
    const where: any = {
      docType: filters.docType,
      relatedEntityType: filters.relatedEntityType,
      relatedEntityId: filters.relatedEntityId,
    };

    if (!this.canViewConfidential(user)) {
      // غير المصرَّح لهم برؤية السرية "interne" يُقيَّدون بالمستندات العامة فقط
      where.confidentiality = 'public';
    } else if (filters.confidentiality) {
      where.confidentiality = filters.confidentiality;
    }

    return this.prisma.document.findMany({
      where,
      include: { uploadedBy: true, mediaFiles: true },
      orderBy: { docDate: 'desc' },
    });
  }

  async findOne(id: number, user?: RequestUser) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { uploadedBy: true, mediaFiles: true },
    });
    if (!doc) throw new NotFoundException('المستند غير موجود');
    if (doc.confidentiality !== 'public' && !this.canViewConfidential(user)) {
      throw new ForbiddenException('غير مسموح بالاطلاع على هذا المستند');
    }
    return doc;
  }

  create(data: {
    title: string;
    docType: string;
    referenceNumber?: string;
    docDate: Date;
    sender?: string;
    recipient?: string;
    relatedEntityType?: string;
    relatedEntityId?: number;
    uploadedById: number;
    confidentiality?: string;
  }) {
    return this.prisma.document.create({ data });
  }

  async update(
    id: number,
    data: Partial<{
      title: string;
      docType: string;
      referenceNumber: string;
      docDate: Date;
      sender: string;
      recipient: string;
      relatedEntityType: string;
      relatedEntityId: number;
      confidentiality: string;
    }>,
  ) {
    await this.ensureExists(id);
    return this.prisma.document.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    await this.prisma.mediaFile.deleteMany({ where: { documentRefId: id } });
    return this.prisma.document.delete({ where: { id } });
  }

  private async ensureExists(id: number) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc) throw new NotFoundException('المستند غير موجود');
    return doc;
  }

  /** يربط ملف وسائط موجود مسبقًا (أو يُسجَّل حديثًا) بهذا المستند. */
  async linkMedia(
    documentId: number,
    data: { fileType: string; fileUrl: string; thumbnailUrl?: string; uploadedById: number },
  ) {
    await this.ensureExists(documentId);
    return this.prisma.mediaFile.create({
      data: {
        ownerType: 'document',
        ownerId: documentId,
        documentRefId: documentId,
        ...data,
      },
    });
  }
}
