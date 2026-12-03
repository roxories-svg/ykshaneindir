import { handleUpload } from '@vercel/blob/client';
import { isAdmin } from './_auth.js';
export default async function handler(req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const body = await handleUpload({ body: req.body, request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (pathname !== 'ykshane.apk') throw new Error('Yalnızca ykshane.apk yüklenebilir.');
        return { allowedContentTypes: ['application/vnd.android.package-archive', 'application/octet-stream'], maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: false, allowOverwrite: true };
      }, onUploadCompleted: async () => {},
    });
    return res.status(200).json(body);
  } catch (error) { return res.status(400).json({ error: error.message || 'Yükleme başlatılamadı.' }); }
}
