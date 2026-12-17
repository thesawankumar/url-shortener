// App start hone se PEHLE env variables check karo.
// Koi zaroori variable missing hai to app turant crash ho jaaye (fail fast),
// na ki pehli request aane pe ajeeb error de.

export interface AppEnv {
  PORT: number;
  DATABASE_URL: string;
  BASE_URL: string;
}

export function validateEnv(raw: Record<string, unknown>): AppEnv {
  const missing = ['DATABASE_URL', 'BASE_URL'].filter((key) => !raw[key]);
  if (missing.length > 0) {
    throw new Error(`Missing env variables: ${missing.join(', ')}`);
  }

  const port = Number(raw.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`PORT must be a positive integer, got "${String(raw.PORT)}"`);
  }

  return {
    PORT: port,
    DATABASE_URL: String(raw.DATABASE_URL),
    // "http://x.com/" -> "http://x.com" taaki baad mein "//code" na bane
    BASE_URL: String(raw.BASE_URL).replace(/\/+$/, ''),
  };
}
