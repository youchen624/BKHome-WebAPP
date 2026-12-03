// apps/api/src/shared/password.ts
import Argon2 from 'argon2';

// Argon2id Options
const ARGON2_OPTIONS: Argon2.HashOptions = {
  type: Argon2.argon2id,
  memoryCost: 65536,     // 64 MiB (unit KiB)
  timeCost: 3,           // iterate times
  parallelism: 4         // parallel times
} as const satisfies Argon2.HashOptions;

/**
 * hash
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  if (!plainPassword) {
    throw new Error('Password cannot be empty');
  }
  return await Argon2.hash(plainPassword, ARGON2_OPTIONS);
}

/**
 * verify
 */
export async function verifyPassword(
  hashedPassword: string,
  plainPassword: string
): Promise<boolean> {
  if (!hashedPassword || !plainPassword) {
    return false;
  }
  try {
    return await Argon2.verify(hashedPassword, plainPassword);
  } catch {
    return false;
  }
}
