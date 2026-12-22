import { seeder } from 'nestjs-seeder';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AppModule } from 'src/app.module';
import {
  User,
  UserSchema,
} from 'src/identity/infrastructure/schemas/user.schema';
import { DemoUsersSeeder } from 'src/database/seeders/demo-users.seeder';

seeder({
  imports: [
    AppModule,
    ConfigModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
}).run([DemoUsersSeeder]);
