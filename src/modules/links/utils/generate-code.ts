import { randomInt } from 'node:crypto';

// Base62 = a-z (26) + A-Z (26) + 0-9 (10)
export const BASE62_ALPHABET =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// 62^7 ≈ 3.5 trillion combinations - collision bahut rare hoga
export const CODE_LENGTH = 7;

// Redirect route pe sirf yahi format allow hai (favicon.ico jaise paths DB tak na jaayein)
export const CODE_PATTERN = new RegExp(`^[A-Za-z0-9]{${CODE_LENGTH}}$`);

// crypto.randomInt use kiya, Math.random nahi: Math.random predictable hota hai,
// crypto wala cryptographically secure hai, codes guess karna mushkil.
export function generateCode(length = CODE_LENGTH): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += BASE62_ALPHABET[randomInt(BASE62_ALPHABET.length)];
  }
  return code;
}
