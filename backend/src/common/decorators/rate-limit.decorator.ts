import { SetMetadata } from '@nestjs/common';

export const SKIP_THROTTLE_KEY = 'skipThrottle';
export const THROTTLE_OPTIONS_KEY = 'throttleOptions';

export const SkipThrottle = () => SetMetadata(SKIP_THROTTLE_KEY, true);

export interface ThrottleOptions {
  name?: string;
  limit?: number;
  ttl?: number;
}

export const Throttle = (options: ThrottleOptions) =>
  SetMetadata(THROTTLE_OPTIONS_KEY, options);
