import { IsObjectId } from 'src/shared/validation';

export class UserIdParamDto {
  @IsObjectId()
  id: string;
}
