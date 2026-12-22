import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetReportPdfQuery } from './get-report-pdf.query';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { GridFsService } from 'src/file-management/infrastructure/gridfs.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { UserRole } from 'src/shared/enums/user-role.enum';

@QueryHandler(GetReportPdfQuery)
export class GetReportPdfHandler implements IQueryHandler<GetReportPdfQuery> {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly gridFsService: GridFsService,
  ) {}

  async execute(query: GetReportPdfQuery) {
    const report = await this.reportRepository.findById(query.reportId, true);

    const canAccess =
      query.userRole === UserRole.ADMIN ||
      String(report.userId) === String(query.userId) ||
      (!!report.supervisorId &&
        String(report.supervisorId) === String(query.userId));

    if (!canAccess) {
      throw new ForbiddenException('No tienes permiso para ver este reporte.');
    }

    if (!report?.pdfPath) {
      throw new NotFoundException(
        'Este reporte no tiene un PDF generado todavía.',
      );
    }

    const signedUrl = await this.gridFsService.getSignedUrl(
      report.pdfPath,
      3600,
    );

    return { url: signedUrl };
  }
}
