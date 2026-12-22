import { IsObjectId } from 'src/shared/validation';

export class SubmitReportDto {
  @IsObjectId()
  reportId: string;
}
