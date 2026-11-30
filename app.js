const downloadButton = document.querySelector('#download-button');
const downloadNote = document.querySelector('#download-note');
document.querySelector('#year').textContent = new Date().getFullYear();

downloadButton.addEventListener('click', async (event) => {
  event.preventDefault();
  downloadButton.classList.add('is-checking');
  downloadNote.textContent = 'İndirme dosyası kontrol ediliyor…';
  try {
    const response = await fetch('/downloads/ykshane.apk', { method: 'HEAD', cache: 'no-store' });
    if (response.ok) {
      const link = document.createElement('a');
      link.href = '/downloads/ykshane.apk';
      link.download = 'ykshane.apk';
      document.body.append(link);
      link.click();
      link.remove();
      downloadNote.textContent = 'İndirme başladı. Dosyayı Android bildirimlerinden açabilirsin.';
    } else {
      downloadNote.textContent = 'APK dosyası henüz eklenmedi. Hazır olduğunda indirme bu sayfadan başlayacak.';
    }
  } catch {
    downloadNote.textContent = 'Şu anda dosyaya ulaşılamadı. Lütfen biraz sonra tekrar dene.';
  } finally {
    downloadButton.classList.remove('is-checking');
  }
});
