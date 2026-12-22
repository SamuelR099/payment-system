export class UpdateHourlyRateCommand {
  readonly userId: string;
  readonly hourlyRate: number;

  constructor(data: UpdateHourlyRateCommand) {
    Object.assign(this, data);
  }
}
