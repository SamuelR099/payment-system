import { ForbiddenException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserRole } from 'src/shared/enums/user-role.enum';

import { GridFsService } from 'src/file-management/infrastructure/gridfs.service';
import { OldReportRepository } from '../../infrastructure/repositories/old-report.repository';
import { GetOldReportPdfQuery } from './get-old-report-pdf.query';

@QueryHandler(GetOldReportPdfQuery)
export class GetOldReportPdfHandler
  implements IQueryHandler<GetOldReportPdfQuery>
{
  constructor(
    private readonly oldReportRepository: OldReportRepository,
    private readonly gridFsService: GridFsService,
  ) {}

  async execute(query: GetOldReportPdfQuery) {
    const { reportId, userId, userRole } = query;
    const report = await this.oldReportRepository.findById(reportId, true);

    if (
      userRole === UserRole.EMPLOYEE &&
      String(report.uploadedBy) !== String(userId)
    ) {
      throw new ForbiddenException('No tienes permiso para ver este reporte.');
    }

    const signedUrl = await this.gridFsService.getSignedUrl(report.pdfPath);

    return { url: signedUrl };
  }
}
