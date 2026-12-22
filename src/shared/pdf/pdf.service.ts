import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { DomainError } from 'src/shared/domain';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as puppeteer from 'puppeteer';

import { GridFsService } from 'src/file-management/infrastructure/gridfs.service';
import { ReportRepository } from 'src/reports/infrastructure/repositories/report.repository';
import { UserRepository } from 'src/identity/infrastructure/repositories/user.repository';
import { ReportDocument } from 'src/reports/infrastructure/schemas/report.schema';
import { TimesheetDocument } from 'src/timesheets/infrastructure/schemas/timesheet.schema';
import { ReportPeriod } from 'src/reports/domain/value-objects/report-period';

import ReportTemplate from './template/ReportTemplate';
import { renderPdfTemplate } from './utils/render-pdf-template.util';

const LOGO_DATA_URL = `data:image/jpeg;base64,${readFileSync(
  join(__dirname, 'assets', 'clockledger-logo.jpg'),
).toString('base64')}`;

@Injectable()
export class PdfService {
  constructor(
    private readonly gridFsService: GridFsService,
    private readonly userRepository: UserRepository,
    @Inject(forwardRef(() => ReportRepository))
    private readonly reportRepository: ReportRepository,
  ) {}

  async generateAndUploadReport(
    report: ReportDocument,
    timesheetDocuments: TimesheetDocument[],
    period: ReportPeriod,
  ) {
    const user = await this.userRepository.findById(report.userId, true);
    const professionalName = `${user.profile.firstName} ${user.profile.lastName}`;

    let supervisorName = 'No asignado';
    if (report.supervisorId) {
      const supervisor = await this.userRepository.findById(
        report.supervisorId,
        false,
      );
      if (supervisor) {
        supervisorName = `${supervisor.profile.firstName} ${supervisor.profile.lastName}`;
      }
    }

    const signatureUrl =
      report.employeeSignatureImage || user.profile.signatureImageUrl;

    const signatureDate = report.employeeSignedAt || new Date();

    const pdfData = {
      logoUrl: LOGO_DATA_URL,
      professionalName,
      position: user.profile.position,
      monthYear: period.getLabel(),
      timesheets: timesheetDocuments.map(ts => {
        const start = 8;
        const endBeforeLunch = start + ts.hours;
        const crossesLunch = endBeforeLunch > 12;
        const end = crossesLunch ? endBeforeLunch + 1 : endBeforeLunch;
        const hours = ts.hours;

        const ampm = end >= 12 ? 'p. m.' : 'a. m.';
        const displayEnd = end > 12 ? end - 12 : end;

        return {
          date: new Date(ts.date).toLocaleDateString('es-PR'),
          description: ts.description,
          startTime: '8:00:00 a. m.',
          endTime: `${displayEnd}:00:00 ${ampm}`,
          hours,
        };
      }),
      totalHours: report.totalHours,
      hourlyRate: report.hourlyRate,
      totalAmount: report.totalAmount,
      professionalSignatureUrl: await this.getBase64Image(signatureUrl),
      supervisorName,
      supervisorSignatureUrl: await this.getBase64Image(
        report.adminSignatureImage,
      ),
      signatureDate: (signatureDate || new Date()).toLocaleDateString('es-PR'),
      supervisorSignatureDate: report.adminSignedAt
        ? report.adminSignedAt.toLocaleDateString('es-PR')
        : '',
    };

    const htmlContent = renderPdfTemplate(ReportTemplate, pdfData);

    try {
      const pdfBuffer = await this.generatePdfFromHtml(htmlContent);
      const fileName = `reports/${report._id}-${report.month}-${report.year}.pdf`;

      const fileId = await this.gridFsService.uploadBuffer(
        fileName,
        pdfBuffer,
        'application/pdf',
      );

      await this.reportRepository.update(report._id.toString(), {
        pdfPath: fileId,
      });

      return fileId;
    } catch (error) {
      console.error('Error generating or uploading PDF:', error);
      throw new DomainError(
        'REPORT_PDF_FAILED',
        'No se pudo generar el PDF del reporte. Intenta de nuevo en unos minutos; si el problema continúa, contacta al administrador.',
      );
    }
  }

  private async getBase64Image(url?: string): Promise<string | undefined> {
    if (!url) return undefined;
    try {
      const { buffer, contentType } = await this.gridFsService.getFileBuffer(url);
      return `data:${contentType};base64,${buffer.toString('base64')}`;
    } catch (e) {
      console.error('Error fetching image for PDF:', e);
      return undefined;
    }
  }

  async generatePdfFromHtml(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      protocolTimeout: 120_000,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-translate',
        '--no-first-run',
      ],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, {
        waitUntil: 'domcontentloaded',
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        footerTemplate:
          '<div style="font-size: 10px; text-align: right; width: 100%; padding-right: 40px;"><span class="pageNumber"></span></div>',
        margin: {
          top: '20px',
          right: '20px',
          bottom: '40px',
          left: '20px',
        },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }
}
