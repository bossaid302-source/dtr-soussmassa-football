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
  Req,
  UseGuards,
} from '@nestjs/common';
import { DocumentsService, DOCUMENT_ADMIN_ROLES } from './documents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

/**
 * القراءة تتطلب مصادقة (المستندات إدارية/مراسلات وليست عرضًا عامًا)، لكن أي مستخدم مسجَّل
 * يمكنه رؤية المستندات ذات السرية "public" فقط؛ أما "interne" فمحصورة بالأدوار الإدارية
 * (تُطبَّق الفلترة والتحقق داخل DocumentsService).
 * الكتابة (إنشاء/تعديل/حذف/ربط وسائط) محصورة بالأدوار الإدارية فقط.
 */
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  findAll(
    @Req() req: any,
    @Query('docType') docType?: string,
    @Query('confidentiality') confidentiality?: string,
    @Query('relatedEntityType') relatedEntityType?: string,
    @Query('relatedEntityId') relatedEntityId?: string,
  ) {
    return this.documentsService.findAll(
      {
        docType,
        confidentiality,
        relatedEntityType,
        relatedEntityId: relatedEntityId ? Number(relatedEntityId) : undefined,
      },
      req.user,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.documentsService.findOne(id, req.user);
  }

  @UseGuards(RolesGuard)
  @Roles(...DOCUMENT_ADMIN_ROLES)
  @Post()
  create(@Body() body: any) {
    return this.documentsService.create({ ...body, docDate: new Date(body.docDate) });
  }

  @UseGuards(RolesGuard)
  @Roles(...DOCUMENT_ADMIN_ROLES)
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    const data: any = { ...body };
    if (body.docDate) data.docDate = new Date(body.docDate);
    return this.documentsService.update(id, data);
  }

  @UseGuards(RolesGuard)
  @Roles(...DOCUMENT_ADMIN_ROLES)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.documentsService.remove(id);
  }

  @UseGuards(RolesGuard)
  @Roles(...DOCUMENT_ADMIN_ROLES)
  @Post(':id/media')
  linkMedia(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.documentsService.linkMedia(id, body);
  }
}
