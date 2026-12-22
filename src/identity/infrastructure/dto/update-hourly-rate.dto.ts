import { IsNumber, Max, Min } from 'class-validator';

export class UpdateHourlyRateDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(10000)
  hourlyRate: number;
}
