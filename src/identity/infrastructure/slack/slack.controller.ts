import { Controller, Get, Param, Query } from '@nestjs/common';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { UserRole } from 'src/shared/enums/user-role.enum';
import { SlackService } from './slack.service';

@Controller('auth/slack')
@Roles([UserRole.ADMIN])
export class SlackController {
  constructor(private readonly slackService: SlackService) {}

  @Get('profile')
  async getProfileByEmail(@Query('email') email: string) {
    return this.slackService.getUserByEmail(email);
  }

  @Get('user/:userId/profile')
  async getProfile(@Param('userId') userId: string) {
    return this.slackService.getUserProfile(userId);
  }
}
