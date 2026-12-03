import { clearAdminCookie, isAdmin } from './_auth.js';
export default function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ authenticated: isAdmin(req) });
  if (req.method === 'DELETE') { clearAdminCookie(res); return res.status(200).json({ ok: true }); }
  return res.status(405).json({ error: 'Method not allowed' });
}
