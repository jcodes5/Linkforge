import { describe, expect, it } from '@jest/globals';
import { validateEnv } from './env';

const baseEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://linkforge:dev_password@localhost:5432/linkforge',
  REDIS_URL: 'redis://localhost:6379',
  BETTER_AUTH_URL: 'http://localhost:4000',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
};

const resendEnv = {
  EMAIL_PROVIDER: 'resend',
  RESEND_API_KEY: 're_test_key_1234567890',
  EMAIL_FROM: 'LinkForge <no-reply@example.com>',
};

describe('validateEnv email configuration', () => {
  it('defaults to development log mode when email settings are omitted', () => {
    const env = validateEnv(baseEnv);

    expect(env.EMAIL_PROVIDER).toBe('log');
    expect(env.EMAIL_DELIVERY_TIMEOUT_MS).toBe(10000);
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.EMAIL_FROM).toBeUndefined();
  });

  it('bounds the per-key API rate limit with a secure default', () => {
    const env = validateEnv(baseEnv);

    expect(env.RATE_LIMIT_API_KEY_PER_MINUTE).toBe(120);
    expect(() => validateEnv({ ...baseEnv, RATE_LIMIT_API_KEY_PER_MINUTE: '0' })).toThrow(
      /RATE_LIMIT_API_KEY_PER_MINUTE/,
    );
  });

  it('accepts Resend configuration in non-production environments', () => {
    const env = validateEnv({
      ...baseEnv,
      ...resendEnv,
      EMAIL_REPLY_TO: 'support@example.com',
      EMAIL_DELIVERY_TIMEOUT_MS: '15000',
    });

    expect(env).toMatchObject({
      EMAIL_PROVIDER: 'resend',
      RESEND_API_KEY: resendEnv.RESEND_API_KEY,
      EMAIL_FROM: resendEnv.EMAIL_FROM,
      EMAIL_REPLY_TO: 'support@example.com',
      EMAIL_DELIVERY_TIMEOUT_MS: 15000,
    });
  });

  it('requires EMAIL_PROVIDER=resend in production', () => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        NODE_ENV: 'production',
      }),
    ).toThrow(/EMAIL_PROVIDER: must be resend when NODE_ENV is production/);
  });

  it('requires Resend credentials and sender when Resend is selected', () => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        NODE_ENV: 'production',
        EMAIL_PROVIDER: 'resend',
      }),
    ).toThrow(/RESEND_API_KEY: is required when EMAIL_PROVIDER is resend/);

    expect(() =>
      validateEnv({
        ...baseEnv,
        NODE_ENV: 'production',
        EMAIL_PROVIDER: 'resend',
      }),
    ).toThrow(/EMAIL_FROM: is required when EMAIL_PROVIDER is resend/);
  });

  it('accepts production Resend configuration', () => {
    const env = validateEnv({
      ...baseEnv,
      ...resendEnv,
      NODE_ENV: 'production',
      EMAIL_REPLY_TO: 'support@example.com',
    });

    expect(env.NODE_ENV).toBe('production');
    expect(env.EMAIL_PROVIDER).toBe('resend');
  });

  it.each([
    'LinkForge',
    '<no-reply@example.com>',
    'LinkForge <not-an-email>',
    'LinkForge\n<no-reply@example.com>',
    'LinkForge <no-reply@example.com> extra',
  ])('rejects invalid EMAIL_FROM value %s', (value) => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        ...resendEnv,
        EMAIL_FROM: value,
      }),
    ).toThrow(/EMAIL_FROM/);
  });

  it.each([
    'no-reply@example.com',
    'LinkForge <no-reply@example.com>',
    'Support Team <support@example.com>',
  ])('accepts valid EMAIL_FROM value %s', (value) => {
    const env = validateEnv({
      ...baseEnv,
      ...resendEnv,
      EMAIL_FROM: value,
    });

    expect(env.EMAIL_FROM).toBe(value);
  });

  it('rejects an invalid EMAIL_REPLY_TO value', () => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        ...resendEnv,
        EMAIL_REPLY_TO: 'not-an-email',
      }),
    ).toThrow(/EMAIL_REPLY_TO/);
  });

  it('bounds EMAIL_DELIVERY_TIMEOUT_MS', () => {
    expect(() =>
      validateEnv({
        ...baseEnv,
        ...resendEnv,
        EMAIL_DELIVERY_TIMEOUT_MS: '500',
      }),
    ).toThrow(/EMAIL_DELIVERY_TIMEOUT_MS/);
  });
});

describe('validateEnv embedded worker configuration', () => {
  it('disables the embedded worker and defaults click concurrency', () => {
    const env = validateEnv(baseEnv);

    expect(env.EMBEDDED_WORKER_ENABLED).toBe(false);
    expect(env.ANALYTICS_CLICK_CONCURRENCY).toBe(5);
  });

  it('enables the embedded worker when requested', () => {
    const env = validateEnv({
      ...baseEnv,
      EMBEDDED_WORKER_ENABLED: 'true',
      ANALYTICS_CLICK_CONCURRENCY: '10',
    });

    expect(env.EMBEDDED_WORKER_ENABLED).toBe(true);
    expect(env.ANALYTICS_CLICK_CONCURRENCY).toBe(10);
  });

  it.each(['0', '51', 'not-a-number'])(
    'rejects invalid ANALYTICS_CLICK_CONCURRENCY value %s',
    (value) => {
      expect(() =>
        validateEnv({
          ...baseEnv,
          ANALYTICS_CLICK_CONCURRENCY: value,
        }),
      ).toThrow(/ANALYTICS_CLICK_CONCURRENCY/);
    },
  );
});

describe('validateEnv API port configuration', () => {
  it('defaults API_PORT to 4000 when neither API_PORT nor PORT is set', () => {
    expect(validateEnv(baseEnv).API_PORT).toBe(4000);
  });

  it('uses PORT as a fallback when API_PORT is omitted', () => {
    expect(validateEnv({ ...baseEnv, PORT: '10000' }).API_PORT).toBe(10000);
  });

  it('prefers an explicit API_PORT over PORT', () => {
    expect(validateEnv({ ...baseEnv, API_PORT: '4001', PORT: '10000' }).API_PORT).toBe(4001);
  });

  it.each([
    ['PORT', { ...baseEnv, PORT: '0' }, /PORT/],
    ['API_PORT', { ...baseEnv, API_PORT: 'not-a-port' }, /API_PORT/],
  ] as const)('rejects an invalid %s value', (_name, env, pattern) => {
    expect(() => validateEnv(env)).toThrow(pattern);
  });
});
