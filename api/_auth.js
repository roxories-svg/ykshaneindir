import { createHmac, timingSafeEqual } from 'node:crypto';

const cookieName = 'ykshane_admin';
const maxAge = 60 * 60 * 8;
function signature(payload) { return createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(payload).digest('base64url'); }

export function isAdmin(req) {
  const token = (req.headers.cookie || '').split(';').map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!token || !process.env.ADMIN_SESSION_SECRET) return false;
  const [payload, supplied] = decodeURIComponent(token).split('.');
  if (!payload || !supplied) return false;
  const expected = signature(payload), a = Buffer.from(supplied), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const expiry = Number(Buffer.from(payload, 'base64url').toString());
  return Number.isFinite(expiry) && expiry > Date.now();
}

export function setAdminCookie(res) {
  const payload = Buffer.from(String(Date.now() + maxAge * 1000)).toString('base64url');
  res.setHeader('Set-Cookie', `${cookieName}=${encodeURIComponent(`${payload}.${signature(payload)}`)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`);
}
export function clearAdminCookie(res) { res.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`); }
