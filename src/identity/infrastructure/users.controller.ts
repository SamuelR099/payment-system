import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
// import { Recaptcha } from '@nestlab/google-recaptcha';

import { Public } from 'src/shared/validation';
import { RateLimit } from 'src/shared/decorators/rate-limit.decorator';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { UserRole } from 'src/shared/enums';

import { CreateUserCommand } from '../application/create-user/create-user.command';

import { CreateUserDto } from './dto/create-user.dto';
import { SignInDto } from './dto/sign-in.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { SignInCommand } from '../application/sign-in/sign-in.command';
import { GetUsersQuery } from '../application/get-users/get-users.query';
import { GetSignatureQuery } from '../application/get-signature/get-signature.query';
import { UpdateUserProfileCommand } from '../application/update-user-profile/update-user-profile.command';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
import { UpdateHourlyRateDto } from './dto/update-hourly-rate.dto';
import { UserIdParamDto } from './dto/user-id-param.dto';
import { GetEmployeesQuery } from '../application/get-employees/get-employees.query';
import { UpdateHourlyRateCommand } from '../application/update-hourly-rate/update-hourly-rate.command';

@Controller('users')
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('/sign-up')
  @Public()
  @RateLimit(5)
  // @Recaptcha()
  async signUp(@Body() body: CreateUserDto) {
    return this.commandBus.execute(new CreateUserCommand(body));
  }

  @Post('/sign-in')
  @Public()
  @RateLimit(10)
  // @Recaptcha()
  signIn(@Body() body: SignInDto) {
    return this.commandBus.execute(new SignInCommand(body));
  }

  @Get('/')
  async getUsers(@Query() query: GetUsersDto) {
    return this.queryBus.execute(new GetUsersQuery(query));
  }

  @Get('/employees')
  @Roles([UserRole.ADMIN])
  async getEmployees() {
    return this.queryBus.execute(new GetEmployeesQuery());
  }

  @Patch('/:id/hourly-rate')
  @Roles([UserRole.ADMIN])
  async updateHourlyRate(
    @Param() params: UserIdParamDto,
    @Body() body: UpdateHourlyRateDto,
  ) {
    return this.commandBus.execute(
      new UpdateHourlyRateCommand({
        userId: params.id,
        hourlyRate: body.hourlyRate,
      }),
    );
  }

  @Get('/me')
  async getMe(@Req() req: { user?: { userId: string } }) {
    return this.queryBus.execute(
      new GetUsersQuery({ userId: req.user.userId }),
    );
  }

  @Get('/me/signature')
  async getMySignature(@Req() req: { user?: { userId: string } }) {
    return this.queryBus.execute(new GetSignatureQuery(req.user.userId));
  }

  @Patch('/me')
  async updateMe(
    @Req() req: { user?: { userId: string } },
    @Body() body: UpdateUserProfileDto,
  ) {
    return this.commandBus.execute(
      new UpdateUserProfileCommand({
        userId: req.user.userId,
        ...body,
      }),
    );
  }
}
