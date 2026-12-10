import { isHTTPError } from 'ky';
import { z } from '../zod';

export const zodFields = {
  username: z
    .string({
      error: (issue) => (issue.input === undefined ? 'Username is required' : 'Invalid username'),
    })
    .trim()
    .min(3, 'Username should be at least 3 characters long')
    .max(255, 'Username should be at most 255 characters long'),
  email: z
    .email('Invalid email')
    .trim()
    .max(255, { message: 'Email should be at most 255 characters long' }),
  optionalEmail: z
    .string()
    .trim()
    .min(0)
    .max(255, { message: 'Email should be at most 255 characters long' })
    .nullable(),
  password: z
    .string({
      error: (issue) => (issue.input === undefined ? 'Password is required' : 'Invalid password'),
    })
    .min(8, 'Password should be at least 8 characters long')
    .max(255, 'Password should be at most 255 characters long'),
  otp: z
    .string({
      error: (issue) => (issue.input === undefined ? 'OTP is required' : 'Invalid OTP'),
    })
    .trim()
    .min(6, 'OTP should be 6 digits long')
    .max(6, 'OTP should be 6 digits long'),
  // A 6-digit TOTP code or a backup code.
  twoFactorCode: z
    .string({
      error: (issue) => (issue.input === undefined ? '2FA code is required' : 'Invalid 2FA code'),
    })
    .trim()
    .min(6, 'Invalid 2FA code')
    .max(32, 'Invalid 2FA code'),
  optionalTwoFactorCode: z.string().trim().max(32, 'Invalid 2FA code').nullable(),
  optionalDate: z.iso.datetime({ offset: true }).nullable(),
};

/**
 * A value of an API enum, checked only to be a string. For values that come from the server: one the
 * backend added before the generated types were updated passes through instead of failing the parse.
 * The backend still validates it on write.
 */
export const apiEnum = <T extends string>() =>
  z.custom<T>((value) => typeof value === 'string', 'Expected a string');

const errorSchema = z.object({
  errors: z.array(
    z.object({
      name: z.string(),
      message: z.string(),
    }),
  ),
});

export type ApiError = z.infer<typeof errorSchema>['errors'][number];

const fallbackError = (message: string): ApiError[] => [{ name: 'unknown_error', message }];

export function parseError(error: unknown): ApiError[] {
  if (!isHTTPError(error)) {
    return fallbackError('Could not reach the server. Please check your connection and try again.');
  }
  const parsed = errorSchema.safeParse(error.data);
  if (parsed.success && parsed.data.errors.length > 0) return parsed.data.errors;
  return fallbackError('Something went wrong. Please try again.');
}
