export class SubmitReportCommand {
  readonly reportId: string;
  readonly supervisorId: string;

  constructor(data: SubmitReportCommand) {
    Object.assign(this, data);
  }
}
