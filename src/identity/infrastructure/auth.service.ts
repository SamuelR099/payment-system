import {
  Injectable,
  NotAcceptableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions, JwtService, JwtSignOptions } from '@nestjs/jwt';

import { HashService } from 'src/shared/hash';
import { User } from '../domain/user.model';
import { UserRepository } from './repositories/user.repository';
import { UserDocument } from './schemas/user.schema';

type Credentials = {
  email?: string;
  phoneNumber?: string;
  password: string;
};
type ValidationOptions = {
  generateToken?: boolean;
};

@Injectable()
export class AuthService {
  private readonly jwtOptions: JwtModuleOptions;
  constructor(
    private readonly configService: ConfigService,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
  ) {
    this.jwtOptions = this.configService.get('jwt');
  }

  async validateUser(
    { email, password }: Credentials,
    { generateToken = false }: ValidationOptions = {},
  ) {
    let user: UserDocument;
    if (email) {
      user = await this.userRepository.findByEmail(email);
    } else {
      return this.denySignIn();
    }

    if (!user) {
      return this.denySignIn();
    }

    if (!(await this.arePasswordsEquals(user, password))) {
      return this.denySignIn();
    }

    return {
      token: generateToken
        ? await this.generateToken({ userId: String(user._id) })
        : undefined,
      user: User.fromModel(user).getUserInfo(),
    };
  }

  private async arePasswordsEquals(user: UserDocument, password: string) {
    return this.hashService.compare(password, user.password);
  }

  async generateToken(
    data: string | Record<string, unknown>,
    options?: JwtSignOptions,
  ) {
    let payload: Record<string, unknown>;

    if (typeof data === 'string') {
      payload = { data }; // Si es un string, lo conviertes en un objeto.
    } else {
      payload = data;
    }

    return this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      ...this.jwtOptions.signOptions,
      ...options,
    });
  }

  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (e) {
      throw new NotAcceptableException('Invalid or expired token');
    }
  }

  async decodeToken<Type = string | { [key: string]: any }>(token: string) {
    return this.jwtService.decode(token) as Type;
  }

  private denySignIn(): never {
    throw new UnauthorizedException();
  }
}
