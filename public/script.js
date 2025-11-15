// === Ambil dan tampilkan foto dari API Picsum ===
async function ambilFoto() {
    try {
      const response = await fetch('https://picsum.photos/v2/list?page=1&limit=6');
      const data = await response.json();
  
      const container = document.getElementById('galeri-container');
      container.innerHTML = '';
  
      data.forEach(foto => {
        const div = document.createElement('div');
        div.className = 'foto-item';
  
        div.innerHTML = `
          <img src="${foto.download_url}" alt="Foto oleh ${foto.author}">
          <p><strong>Oleh: ${foto.author}</strong></p>
          <div class="komentar" id="komentar-${foto.id}">Memuat komentar...</div>
          <form>
            <input type="text" name="isi_komentar" placeholder="Tulis komentar..." required>
            <button type="submit">Kirim</button>
          </form>
        `;
  
        container.appendChild(div);
  
        const komentarDiv = div.querySelector('.komentar');
        muatKomentar(foto.id, komentarDiv);
  
        const form = div.querySelector('form');
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const isi_komentar = form.isi_komentar.value.trim();
          if (!isi_komentar) return;
  
          try {
            const res = await fetch('/api/komentar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ photo_id: foto.id, isi_komentar })
            });
  
            const result = await res.json();
            if (result.message === 'Komentar berhasil disimpan') {
              form.reset();
              muatKomentar(foto.id, komentarDiv);
            } else {
              alert('❌ Gagal menyimpan komentar.');
            }
          } catch (error) {
            console.error('Error kirim komentar:', error);
            alert('Terjadi kesalahan saat mengirim komentar.');
          }
        });
      });
    } catch (error) {
      console.error('Gagal memuat foto:', error);
      document.getElementById('galeri-container').innerHTML = '❌ Gagal memuat galeri.';
    }
  }
  
  // === Fungsi untuk memuat komentar dari database ===
  async function muatKomentar(photoId, elemenKomentar) {
    try {
      const res = await fetch(`/api/komentar/${photoId}`);
      const komentarList = await res.json();
  
      if (komentarList.length === 0) {
        elemenKomentar.innerHTML = '<p>Belum ada komentar.</p>';
      } else {
        elemenKomentar.innerHTML = komentarList
          .map(k => `<p>💬 ${k.isi_komentar}</p>`)
          .join('');
      }
    } catch (error) {
      console.error('Gagal memuat komentar:', error);
      elemenKomentar.innerHTML = '<p>Gagal memuat komentar.</p>';
    }
  }
  
  // Jalankan fungsi saat halaman dibuka
  ambilFoto();