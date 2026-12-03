import { timingSafeEqual } from 'node:crypto';
import { setAdminCookie } from './_auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !process.env.ADMIN_SESSION_SECRET) return res.status(503).json({ error: 'Admin ayarları sunucuda yapılandırılmamış.' });
  const supplied = Buffer.from(String(req.body?.password || '')), expected = Buffer.from(password);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return res.status(401).json({ error: 'Şifre hatalı.' });
  setAdminCookie(res);
  return res.status(200).json({ ok: true });
}
