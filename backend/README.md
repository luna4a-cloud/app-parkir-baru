# BACKEND APLIKASI PARKIR

## 1. Deskripsi Proyek

Backend Aplikasi Parkir merupakan sistem pengelolaan parkir berbasis REST API yang dikembangkan menggunakan JavaScript, Node.js, Express.js, dan MySQL.

Proyek ini dibuat berdasarkan dokumen P2-SPK dan Swimlane Diagram Aplikasi Parkir.

Sistem memiliki tiga role pengguna, yaitu:

- **Admin:** Mengelola data User, Tarif Parkir, Area Parkir, Kendaraan, dan Log Aktivitas.
- **Petugas:** Mengelola transaksi kendaraan masuk dan keluar, membuat karcis, menghitung biaya parkir, memvalidasi pembayaran, serta menghasilkan data struk parkir.
- **Owner:** Melihat rekap transaksi dan pendapatan parkir berdasarkan periode tertentu.

Pengembangan dilakukan dalam empat sprint.

## 2. Teknologi yang Digunakan

- JavaScript
- Node.js
- Express.js
- MySQL
- MySQL2
- JSON Web Token (JWT)
- bcrypt
- dotenv
- XAMPP / phpMyAdmin
- Visual Studio Code
- REST Client

## 3. Pembagian Sprint

### Sprint 1 — Setup dan Authentication

Fitur:

- Setup project Node.js dan Express.js
- Koneksi database MySQL
- Login dan logout
- Autentikasi JWT
- Middleware hak akses berdasarkan role
- Pengelolaan token saat logout
- Log aktivitas

### Sprint 2 — CRUD Master Data

Fitur:

- CRUD User
- CRUD Tarif Parkir
- CRUD Area Parkir
- CRUD Kendaraan
- Validasi data
- Pemeriksaan hak akses Admin
- Pencatatan aktivitas

### Sprint 3 — Transaksi Parkir

Fitur:

- Pengecekan slot parkir motor dan mobil
- Input plat nomor, jenis kendaraan, dan warna
- Transaksi kendaraan masuk
- Pembuatan nomor karcis otomatis
- Pemberian nomor slot parkir
- Pencarian dan validasi nomor karcis
- Perhitungan durasi dan biaya parkir
- Validasi format serta nominal pembayaran
- Notifikasi pembayaran berhasil atau gagal
- Pembuatan data struk parkir
- Konfirmasi transaksi keluar
- Pembaruan status slot menjadi kosong
- Pengamanan kapasitas area parkir

Tarif parkir yang digunakan:

| Jenis Kendaraan | Tarif |
|---|---|
| Motor | Rp3.000/jam |
| Mobil | Rp5.000/jam |

Durasi parkir dihitung dengan pembulatan ke atas dan minimal satu jam.

Nominal pembayaran harus sesuai dengan biaya yang ditampilkan sistem.

Contoh apabila tagihan Rp5.000:

| Input | Hasil |
|---|---|
| `5.000` | Berhasil |
| `5000` | Gagal |
| `5,000` | Gagal |
| `50.000` | Gagal |
| `4.000` | Gagal |

Jika pembayaran gagal, transaksi belum lunas dan slot parkir tetap terisi.

### Sprint 4 — Reporting dan Testing

Fitur:

- Rekap seluruh transaksi selesai
- Rekap berdasarkan tanggal mulai dan tanggal selesai
- Total transaksi parkir
- Jumlah transaksi motor dan mobil
- Total pendapatan parkir
- Pendapatan berdasarkan jenis kendaraan
- Daftar transaksi dengan pagination
- Detail transaksi
- Validasi periode laporan
- Pembatasan akses laporan khusus Owner
- Pengujian integrasi Sprint 1–4

## 4. Database

Database menggunakan nama `parkir`.

Terdapat enam tabel utama:

1. `tb_user`
2. `tb_tarif`
3. `tb_area_parkir`
4. `tb_kendaraan`
5. `tb_transaksi`
6. `tb_log_aktivitas`

Tabel `tb_transaksi` memiliki kolom tambahan untuk menyimpan nomor karcis, nomor slot, tarif saat masuk, pembayaran, dan status slot aktif.

Tabel `tb_user` menggunakan kolom `token_version` sebagai pendukung pembatalan token saat logout.

File SQL disimpan di:

`database/parkir.sql`

## 5. Instalasi Project

### Persyaratan

- Node.js
- npm
- MySQL / XAMPP
- Visual Studio Code

### Langkah Instalasi

1. Jalankan MySQL melalui XAMPP.
2. Buka folder `backend` menggunakan VS Code.
3. Buka terminal.
4. Instal seluruh dependency.

```bash
npm install
```

5. Buat file `.env` berdasarkan `.env.example`.

Untuk PowerShell:

```powershell
Copy-Item .env.example .env
```

6. Sesuaikan konfigurasi database, JWT Secret, dan kredensial akun Admin pada `.env`.

7. Import `database/parkir.sql` ke phpMyAdmin.

8. Jika akun Admin belum tersedia, jalankan script seed Admin:

```bash
npm run seed:admin
```

9. Jalankan server:

```bash
npm run dev
```

10. Akses endpoint:

`http://localhost:3000/api/health`

Server berjalan menggunakan port 3000 sesuai konfigurasi project.

## 6. Daftar Endpoint REST API

### Authentication

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/login` | Publik |
| GET | `/api/auth/me` | Login |
| POST | `/api/auth/logout` | Login |

### User

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/users` | Admin |
| GET | `/api/users/:id` | Admin |
| POST | `/api/users` | Admin |
| PUT | `/api/users/:id` | Admin |
| DELETE | `/api/users/:id` | Admin |

### Tarif Parkir

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/tarif` | Admin |
| GET | `/api/tarif/:id` | Admin |
| POST | `/api/tarif` | Admin |
| PUT | `/api/tarif/:id` | Admin |
| DELETE | `/api/tarif/:id` | Admin |

### Area Parkir

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/area-parkir` | Admin |
| GET | `/api/area-parkir/:id` | Admin |
| POST | `/api/area-parkir` | Admin |
| PUT | `/api/area-parkir/:id` | Admin |
| DELETE | `/api/area-parkir/:id` | Admin |

### Kendaraan

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/kendaraan` | Admin |
| GET | `/api/kendaraan/:id` | Admin |
| POST | `/api/kendaraan` | Admin |
| PUT | `/api/kendaraan/:id` | Admin |
| DELETE | `/api/kendaraan/:id` | Admin |

### Transaksi Parkir

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/transaksi/slot` | Petugas |
| POST | `/api/transaksi/masuk` | Petugas |
| GET | `/api/transaksi/karcis/:nomor` | Petugas |
| GET | `/api/transaksi/karcis/:nomor/biaya` | Petugas |
| POST | `/api/transaksi/pembayaran` | Petugas |
| POST | `/api/transaksi/keluar` | Petugas |
| GET | `/api/transaksi/:id/struk` | Petugas |

### Laporan Owner

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/laporan/rekap` | Owner |
| GET | `/api/laporan/transaksi` | Owner |
| GET | `/api/laporan/transaksi/:id` | Owner |

Contoh filter laporan:

`/api/laporan/rekap?tanggal_mulai=2026-11-01&tanggal_selesai=2026-11-30`

### Log Aktivitas

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/log-aktivitas` | Admin |

## 7. Pengujian REST Client

Pengujian dilakukan menggunakan extension REST Client di Visual Studio Code.

Seluruh request disimpan pada:

`testing.http`

Pengujian mencakup:

- Login dan logout
- Hak akses Admin, Petugas, dan Owner
- CRUD Master Data
- Transaksi kendaraan masuk dan keluar
- Pencarian karcis
- Perhitungan biaya parkir
- Validasi pembayaran berhasil dan gagal
- Pencegahan pembayaran berulang
- Pencegahan penggunaan karcis dua kali
- Pencegahan kendaraan keluar sebelum lunas
- Pembaruan status slot parkir
- Pengamanan perubahan kapasitas area parkir
- Rekap laporan Owner
- Pengujian integrasi seluruh sprint

Respons HTTP yang diharapkan meliputi:

| Status | Keterangan |
|---|---|
| 200 | Request berhasil |
| 201 | Data berhasil dibuat |
| 400 | Input tidak valid |
| 401 | Belum terautentikasi |
| 403 | Tidak memiliki hak akses |
| 404 | Data tidak ditemukan |
| 409 | Konflik data atau transaksi |

## 8. Keamanan Sistem

- Password disimpan menggunakan hash.
- Authentication menggunakan JWT.
- Role diverifikasi melalui middleware.
- Logout membatalkan token berdasarkan `token_version`.
- Validasi input dilakukan pada endpoint.
- Transaksi database digunakan untuk menjaga konsistensi data parkir.
- Slot yang sedang terisi tidak dapat digunakan kendaraan lain.
- Kendaraan tidak dapat keluar sebelum pembayaran berhasil.
- Nomor karcis yang sudah digunakan tidak dapat digunakan kembali.
- Perubahan kapasitas area tidak boleh mengganggu slot aktif.

## 9. Catatan Pengembangan

Backend menyediakan data untuk pencetakan karcis dan struk serta status izin pembukaan palang.

Pencetakan fisik dan pengendalian palang menggunakan perangkat keras belum diimplementasikan pada backend ini.

Frontend diperlukan untuk menyediakan antarmuka pengguna kepada Admin, Petugas, dan Owner.

File `.env` berisi data rahasia dan tidak boleh diunggah ke repository publik.

## 10. Status Proyek

- Sprint 1: Selesai
- Sprint 2: Selesai
- Sprint 3: Selesai
- Sprint 4: Fitur laporan dan pengujian integrasi selesai

Tahap akhir mencakup dokumentasi, backup database, pemeriksaan konfigurasi, serta persiapan deployment.