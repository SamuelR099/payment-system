import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserRepository } from 'src/identity/infrastructure/repositories/user.repository';
import { GetEmployeesQuery } from './get-employees.query';

@QueryHandler(GetEmployeesQuery)
export class GetEmployeesHandler implements IQueryHandler<GetEmployeesQuery> {
  constructor(private readonly userRepository: UserRepository) {}

  async execute() {
    const employees = await this.userRepository.findEmployeesWithRates();
    return employees.map(employee => ({
      id: String(employee._id),
      email: employee.email,
      profile: {
        firstName: employee.profile?.firstName ?? '',
        lastName: employee.profile?.lastName ?? '',
        position: employee.profile?.position,
        hourlyRate: employee.profile?.hourlyRate ?? null,
      },
    }));
  }
}
