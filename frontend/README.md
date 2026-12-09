# GateFlow — Frontend React

Node.js sesuai persyaratan Vite pada package.json. Jalankan `npm install` lalu `npm run dev`. Backend asli harus berjalan pada port 3000 dan MySQL aktif. Jika port API berbeda, salin .env.example menjadi .env dan ubah URL.

## Uji manual Sprint 1–4
- Login masing-masing role dengan akun database, refresh halaman, logout; coba URL role lain.
- Admin: tambah, lihat, edit dan nonaktifkan pengguna; CRUD tarif, area dan kendaraan; lihat log. Coba ubah nama area yang dilindungi dan kurangi kapasitas di bawah slot aktif.
- Petugas: pilih motor/mobil dan slot kosong, masuk, cetak karcis, cari karcis, cek biaya, bayar nominal persis format_biaya, cetak struk, keluar. Pastikan slot kosong kembali. Coba nominal salah, karcis salah, transaksi ulang. Tombol struk dan keluar hanya tampil setelah lunas.
- Owner: rekap, filter tanggal, pagination, detail dan cetak laporan halaman aktif. Coba periode terbalik.
- Validasi otorisasi, konflik dan transaksi tetap menjadi tanggung jawab backend. Tidak ada data dummy atau akun hardcoded.

Pengujian integrasi MySQL dan build belum dijalankan di lingkungan pembuatan ZIP.
