export interface ExponentialBackoffConfig {
  initialDelay: number;
  maxDelay: number;
  multiplier: number;
  jitter: boolean;
}

export const DEFAULT_EXPONENTIAL_BACKOFF_CONFIG: ExponentialBackoffConfig = {
  initialDelay: 1000,
  maxDelay: 30000,
  multiplier: 2,
  jitter: true,
};

export function calculateExponentialBackoff(
  attempt: number,
  config: ExponentialBackoffConfig = DEFAULT_EXPONENTIAL_BACKOFF_CONFIG,
): number {
  let delay = config.initialDelay * Math.pow(config.multiplier, attempt - 1);

  delay = Math.min(delay, config.maxDelay);

  if (config.jitter) {
    delay = delay * (0.5 + Math.random() * 0.5);
  }

  return Math.floor(delay);
}
