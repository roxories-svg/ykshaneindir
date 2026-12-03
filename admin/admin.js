const loginForm = document.querySelector('#login-form');
const loginStatus = document.querySelector('#login-status');
const uploadPanel = document.querySelector('#upload-panel');
const fileInput = document.querySelector('#apk-file');
const uploadStatus = document.querySelector('#upload-status');
const progressWrap = document.querySelector('#progress-wrap');
const progressBar = document.querySelector('#progress-bar');
const progressLabel = document.querySelector('#progress-label');

function showPanel() { loginForm.hidden = true; uploadPanel.hidden = false; }
async function checkSession() {
  const response = await fetch('/api/session');
  if (response.ok && (await response.json()).authenticated) showPanel();
}
checkSession();

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginStatus.textContent = 'Giriş kontrol ediliyor…';
  const response = await fetch('/api/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: new FormData(loginForm).get('password') }),
  });
  const result = await response.json();
  if (!response.ok) { loginStatus.textContent = result.error || 'Giriş yapılamadı.'; return; }
  loginStatus.textContent = ''; showPanel();
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]; if (!file) return;
  uploadStatus.textContent = '';
  if (!file.name.toLowerCase().endsWith('.apk')) { uploadStatus.textContent = 'Lütfen .apk uzantılı bir dosya seç.'; fileInput.value = ''; return; }
  if (file.size > 200 * 1024 * 1024) { uploadStatus.textContent = 'Dosya boyutu 200 MB sınırını aşıyor.'; fileInput.value = ''; return; }
  progressWrap.hidden = false; progressBar.style.width = '0%'; progressLabel.textContent = 'Yükleme başlatılıyor…';
  try {
    const { upload } = await import('https://esm.sh/@vercel/blob/client@2.0.0');
    await upload('ykshane.apk', file, { access: 'public', handleUploadUrl: '/api/upload-token', clientPayload: '', onUploadProgress: ({ percentage }) => { progressBar.style.width = `${percentage}%`; progressLabel.textContent = `Yükleniyor… ${Math.round(percentage)}%`; } });
    progressBar.style.width = '100%'; progressLabel.textContent = 'Yükleme tamamlandı'; uploadStatus.textContent = 'Yeni APK yayına alındı. İndirme bağlantısı güncellendi.';
  } catch (error) {
    uploadStatus.textContent = error.message || 'Yükleme başarısız oldu. Vercel Blob ayarlarını kontrol et.';
    progressLabel.textContent = 'Yükleme tamamlanamadı.';
  } finally { fileInput.value = ''; }
});

document.querySelector('#logout-button').addEventListener('click', async () => {
  await fetch('/api/session', { method: 'DELETE' });
  uploadPanel.hidden = true; loginForm.hidden = false; loginStatus.textContent = 'Oturum kapatıldı.';
});
