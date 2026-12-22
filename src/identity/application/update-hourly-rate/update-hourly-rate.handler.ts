import { NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserRepository } from 'src/identity/infrastructure/repositories/user.repository';
import { UserRole } from 'src/shared/enums';
import { UpdateHourlyRateCommand } from './update-hourly-rate.command';

@CommandHandler(UpdateHourlyRateCommand)
export class UpdateHourlyRateHandler
  implements ICommandHandler<UpdateHourlyRateCommand>
{
  constructor(private readonly userRepository: UserRepository) {}

  async execute({ userId, hourlyRate }: UpdateHourlyRateCommand) {
    const user = await this.userRepository.findById(userId);
    if (!user || user.role !== UserRole.EMPLOYEE) {
      throw new NotFoundException('Empleado no encontrado.');
    }

    await this.userRepository.update(userId, {
      'profile.hourlyRate': hourlyRate,
    });

    return { id: userId, hourlyRate };
  }
}
