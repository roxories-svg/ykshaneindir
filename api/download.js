import { list } from '@vercel/blob';
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  try {
    const { blobs } = await list({ prefix: 'ykshane.apk', limit: 1 });
    if (!blobs.length) return res.status(404).send('APK dosyası henüz yüklenmedi.');
    res.setHeader('Cache-Control', 'no-store'); res.setHeader('Location', blobs[0].url);
    return res.status(302).end();
  } catch { return res.status(503).send('İndirme şu anda kullanılamıyor.'); }
}
