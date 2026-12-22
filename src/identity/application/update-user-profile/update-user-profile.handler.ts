import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserRepository } from 'src/identity/infrastructure/repositories/user.repository';
import { User } from 'src/identity/domain/user.model';
import { DEMO_EMAILS } from 'src/database/seeders/demo-users.seeder';
import { DomainError } from 'src/shared/domain';
import { UpdateUserProfileCommand } from './update-user-profile.command';

@CommandHandler(UpdateUserProfileCommand)
export class UpdateUserProfileHandler
  implements ICommandHandler<UpdateUserProfileCommand>
{
  constructor(private readonly userRepository: UserRepository) {}

  async execute(command: UpdateUserProfileCommand) {
    const { userId, firstName, lastName, email, position, signatureImageUrl } =
      command;

    const current = await this.userRepository.findById(userId, true);
    if (
      email &&
      email !== current.email &&
      DEMO_EMAILS.includes(current.email)
    ) {
      throw new DomainError(
        'DEMO_EMAIL_LOCKED',
        'El correo de las cuentas de demo no se puede cambiar.',
      );
    }

    const updated = await this.userRepository.update(userId, {
      email,
      'profile.firstName': firstName,
      'profile.lastName': lastName,
      'profile.position': position,
      'profile.signatureImageUrl': signatureImageUrl,
    });

    const user = User.fromModel(updated);
    return { user: user.getUserInfo() };
  }
}
