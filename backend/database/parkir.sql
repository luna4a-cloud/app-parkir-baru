
CREATE DATABASE IF NOT EXISTS parkir CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parkir;

-- Keenam tabel mengikuti skema P2-SPK halaman 2.
-- token_version digunakan untuk mencabut token.
-- boleh_hapus_baru digunakan untuk validasi hapus permanen akun baru.

CREATE TABLE IF NOT EXISTS tb_user (
  id_user INT AUTO_INCREMENT PRIMARY KEY,
  nama_lengkap VARCHAR(50) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'petugas', 'owner') NOT NULL,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  token_version INT NOT NULL DEFAULT 0,
  boleh_hapus_baru TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tb_tarif (
  id_tarif INT AUTO_INCREMENT PRIMARY KEY,
  jenis_kendaraan ENUM('motor','mobil','lainnya') NOT NULL UNIQUE,
  tarif_per_jam DECIMAL(10,0) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tb_area_parkir (
  id_area INT AUTO_INCREMENT PRIMARY KEY,
  nama_area VARCHAR(50) NOT NULL,
  kapasitas INT NOT NULL DEFAULT 0,
  terisi INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tb_kendaraan (
  id_kendaraan INT AUTO_INCREMENT PRIMARY KEY,
  plat_nomor VARCHAR(15) NOT NULL UNIQUE,
  jenis_kendaraan VARCHAR(20) NOT NULL,
  warna VARCHAR(20),
  pemilik VARCHAR(100),
  id_user INT NOT NULL,
  CONSTRAINT fk_kendaraan_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tb_transaksi (
  id_parkir INT AUTO_INCREMENT PRIMARY KEY,
  id_kendaraan INT NOT NULL,
  waktu_masuk DATETIME NOT NULL,
  waktu_keluar DATETIME DEFAULT NULL,
  id_tarif INT NOT NULL,
  durasi_jam INT DEFAULT NULL,
  biaya_total DECIMAL(10,0) DEFAULT NULL,
  status ENUM('masuk','keluar') NOT NULL DEFAULT 'masuk',
  id_user INT NOT NULL,
  id_area INT NOT NULL,
  INDEX idx_transaksi_status_waktu (status, waktu_masuk),
  CONSTRAINT fk_transaksi_kendaraan FOREIGN KEY (id_kendaraan) REFERENCES tb_kendaraan(id_kendaraan),
  CONSTRAINT fk_transaksi_tarif FOREIGN KEY (id_tarif) REFERENCES tb_tarif(id_tarif),
  CONSTRAINT fk_transaksi_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user),
  CONSTRAINT fk_transaksi_area FOREIGN KEY (id_area) REFERENCES tb_area_parkir(id_area)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tb_log_aktivitas (
  id_log INT AUTO_INCREMENT PRIMARY KEY,
  id_user INT NOT NULL,
  aktivitas VARCHAR(100) NOT NULL,
  waktu_aktivitas DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_log_waktu (waktu_aktivitas),
  CONSTRAINT fk_log_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user)
) ENGINE=InnoDB;
