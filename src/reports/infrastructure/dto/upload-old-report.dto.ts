import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UploadOldReportDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  pdfFileName: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  referenceMonth: number;

  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  referenceYear: number;
}
