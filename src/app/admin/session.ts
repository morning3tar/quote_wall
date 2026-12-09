import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const sessionName = 'quote_wall_admin';
const sessionSeconds = 8 * 60 * 60;
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/admin',
};

function getAdminConfig() {
  const username = process.env.QUOTE_WALL_ADMIN_USERNAME;
  const password = process.env.QUOTE_WALL_ADMIN_PASSWORD;
  const secret = process.env.QUOTE_WALL_ADMIN_SESSION_SECRET;
  return username && password && secret && Buffer.byteLength(secret) >= 32
    ? { username, password, secret }
    : null;
}

function digest(secret: string, values: string[]) {
  return createHmac('sha256', secret).update(JSON.stringify(values)).digest();
}

function sessionDigest(config: NonNullable<ReturnType<typeof getAdminConfig>>, expires: string) {
  return digest(config.secret, ['session', config.username, config.password, expires]);
}

export function isAdminConfigured() {
  return getAdminConfig() !== null;
}

export async function startAdminSession(username: string, password: string) {
  const config = getAdminConfig();
  if (!config) return false;

  const validCredentials = timingSafeEqual(
    digest(config.secret, ['login', username, password]),
    digest(config.secret, ['login', config.username, config.password]),
  );
  if (!validCredentials) return false;

  const expires = String(Date.now() + sessionSeconds * 1000);
  const cookieStore = await cookies();
  cookieStore.set(sessionName, `${expires}.${sessionDigest(config, expires).toString('hex')}`, {
    ...cookieOptions,
    maxAge: sessionSeconds,
  });
  return true;
}

export async function hasAdminSession() {
  const session = (await cookies()).get(sessionName)?.value;
  const config = getAdminConfig();
  if (!config) return false;

  const match = session?.match(/^(\d{13})\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= Date.now()) return false;

  return timingSafeEqual(sessionDigest(config, match[1]), Buffer.from(match[2], 'hex'));
}

export async function endAdminSession() {
  (await cookies()).set(sessionName, '', { ...cookieOptions, maxAge: 0 });
}
