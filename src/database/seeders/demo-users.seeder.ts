import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { hash } from 'bcrypt';
import { Seeder } from 'nestjs-seeder';
import {
  User,
  UserDocument,
} from 'src/identity/infrastructure/schemas/user.schema';
import { EmployeePosition } from 'src/shared/enums/employee-position.enum';
import { UserRole } from 'src/shared/enums/user-role.enum';

export const DEMO_PASSWORD = 'ClockLedgerDemo2026';

export const DEMO_EMAILS = [
  'supervisor.demo@example.com',
  'empleado.demo@example.com',
];

const DEMO_USERS = [
  {
    email: 'supervisor.demo@example.com',
    role: UserRole.SUPERVISOR,
    firstName: 'Supervisor',
    lastName: 'Demo',
  },
  {
    email: 'empleado.demo@example.com',
    role: UserRole.EMPLOYEE,
    firstName: 'Empleado',
    lastName: 'Demo',
    position: EmployeePosition.FRONTEND,
    hourlyRate: 25,
  },
];

@Injectable()
export class DemoUsersSeeder implements Seeder {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async seed() {
    const password = await hash(DEMO_PASSWORD, 10);

    for (const user of DEMO_USERS) {
      await this.userModel.updateOne(
        { email: user.email },
        {
          $set: {
            email: user.email,
            password,
            role: user.role,
            'profile.firstName': user.firstName,
            'profile.lastName': user.lastName,
            ...(user.position && { 'profile.position': user.position }),
            ...(user.hourlyRate && { 'profile.hourlyRate': user.hourlyRate }),
          },
        },
        { upsert: true },
      );
    }

    return { demoUsers: DEMO_USERS.length };
  }

  async drop() {
    await this.userModel.deleteMany({
      email: { $in: DEMO_EMAILS },
    });
  }
}
