import { applyDecorators, SetMetadata } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

export const RATE_LIMIT_KEY = 'rateLimit';

export const RateLimit = (limit: number, ttl = 60_000) =>
  applyDecorators(
    SetMetadata(RATE_LIMIT_KEY, true),
    Throttle({ default: { limit, ttl } }),
  );
