import { UserRole } from 'src/shared/enums';

export class GetUsersQuery {
  readonly userId?: string;
  readonly role?: UserRole;

  constructor(data: GetUsersQuery) {
    Object.assign(this, data);
  }
}
