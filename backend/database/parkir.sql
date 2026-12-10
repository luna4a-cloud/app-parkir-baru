-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 10, 2026 at 02:44 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `parkir`
--

-- --------------------------------------------------------

--
-- Table structure for table `tb_area_parkir`
--

CREATE TABLE `tb_area_parkir` (
  `id_area` int(11) NOT NULL,
  `nama_area` varchar(50) NOT NULL,
  `kapasitas` int(11) NOT NULL DEFAULT 0,
  `terisi` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_area_parkir`
--

INSERT INTO `tb_area_parkir` (`id_area`, `nama_area`, `kapasitas`, `terisi`) VALUES
(1, 'Area Motor', 65, 0),
(2, 'Area Mobil', 30, 0);

-- --------------------------------------------------------

--
-- Table structure for table `tb_kendaraan`
--

CREATE TABLE `tb_kendaraan` (
  `id_kendaraan` int(11) NOT NULL,
  `plat_nomor` varchar(15) NOT NULL,
  `jenis_kendaraan` varchar(20) NOT NULL,
  `warna` varchar(20) DEFAULT NULL,
  `pemilik` varchar(100) DEFAULT NULL,
  `id_user` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_kendaraan`
--

INSERT INTO `tb_kendaraan` (`id_kendaraan`, `plat_nomor`, `jenis_kendaraan`, `warna`, `pemilik`, `id_user`) VALUES
(4, 'B4321MTR', 'motor', 'Hitam', NULL, 3),
(5, 'B5678MBL', 'mobil', 'Putih', NULL, 3),
(6, 'B9876TST', 'motor', 'Biru', NULL, 3),
(7, 'B7654SLT', 'motor', 'Biru', NULL, 3),
(8, 'B1254DEF', 'motor', 'hijau', NULL, 3),
(9, 'B9977EFG', 'mobil', 'pink', NULL, 3),
(10, 'F9576DND', 'motor', 'ungu', NULL, 3),
(12, 'A9877FNF', 'motor', 'hitam', NULL, 3);

-- --------------------------------------------------------

--
-- Table structure for table `tb_log_aktivitas`
--

CREATE TABLE `tb_log_aktivitas` (
  `id_log` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `aktivitas` varchar(100) NOT NULL,
  `waktu_aktivitas` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_log_aktivitas`
--

INSERT INTO `tb_log_aktivitas` (`id_log`, `id_user`, `aktivitas`, `waktu_aktivitas`) VALUES
(1, 2, 'Login', '2026-11-12 13:16:07'),
(2, 2, 'Login', '2026-11-12 13:19:26'),
(3, 2, 'Logout', '2026-11-12 13:27:05'),
(4, 2, 'Login', '2026-11-12 13:44:50'),
(5, 3, 'Login', '2026-11-12 14:15:31'),
(6, 4, 'Login', '2026-11-12 14:18:06'),
(7, 2, 'Login', '2026-11-12 21:50:29'),
(8, 2, 'Login', '2026-11-12 21:50:52'),
(9, 2, 'Login', '2026-11-12 21:53:56'),
(10, 2, 'Tambah user #5', '2026-11-12 22:04:31'),
(11, 2, 'Ubah user #5', '2026-11-12 22:08:09'),
(12, 2, 'Nonaktifkan user #5', '2026-11-12 22:09:03'),
(13, 2, 'Login', '2026-11-15 12:22:54'),
(14, 3, 'Login', '2026-11-15 12:28:33'),
(15, 2, 'Login', '2026-11-15 12:51:09'),
(16, 2, 'Menambahkan tarif motor', '2026-11-15 12:52:10'),
(17, 2, 'Menambahkan tarif mobil', '2026-11-15 12:52:17'),
(18, 2, 'Tambah area parkir #1', '2026-11-15 14:26:56'),
(19, 2, 'Tambah area parkir #2', '2026-11-15 14:27:25'),
(20, 2, 'Login', '2026-11-18 20:11:34'),
(21, 2, 'Ubah area parkir #1', '2026-11-18 20:13:28'),
(22, 2, 'Tambah area parkir #3', '2026-11-18 20:19:30'),
(23, 2, 'Hapus area parkir #3', '2026-11-18 20:19:42'),
(24, 2, 'Tambah area parkir #4', '2026-11-18 20:21:50'),
(25, 2, 'Tambah kendaraan B1234ABC', '2026-11-18 21:06:50'),
(26, 2, 'Tambah kendaraan B5678XYZ', '2026-11-18 21:07:32'),
(27, 2, 'Ubah kendaraan B1234ABC', '2026-11-18 21:08:31'),
(28, 2, 'Login', '2026-11-18 21:09:56'),
(29, 2, 'Login', '2026-11-18 21:51:51'),
(30, 2, 'Ubah kendaraan B1234ABC', '2026-11-18 22:28:19'),
(31, 2, 'Tambah kendaraan B9999TST', '2026-11-18 22:32:50'),
(32, 2, 'Hapus kendaraan B9999TST', '2026-11-18 22:33:32'),
(33, 3, 'Login', '2026-11-18 22:35:06'),
(34, 3, 'Login', '2026-11-19 20:44:16'),
(35, 3, 'Parkir masuk PK-08BD5159830A9256', '2026-11-19 20:52:50'),
(36, 3, 'Parkir masuk PK-DB86EE7FFE323CB0', '2026-11-19 20:54:24'),
(37, 3, 'Pembayaran PK-08BD5159830A9256', '2026-11-19 21:38:18'),
(38, 3, 'Pembayaran PK-DB86EE7FFE323CB0', '2026-11-19 21:39:05'),
(39, 3, 'Parkir keluar PK-08BD5159830A9256', '2026-11-19 21:53:00'),
(40, 3, 'Parkir keluar PK-DB86EE7FFE323CB0', '2026-11-19 21:53:07'),
(41, 3, 'Login', '2026-11-20 22:47:25'),
(42, 2, 'Login', '2026-11-20 22:50:04'),
(43, 3, 'Login', '2026-11-20 22:50:08'),
(44, 4, 'Login', '2026-11-20 22:50:38'),
(45, 3, 'Parkir masuk PK-958C53E67CE63802', '2026-11-20 23:02:20'),
(46, 3, 'Pembayaran PK-958C53E67CE63802', '2026-11-20 23:03:53'),
(47, 3, 'Parkir keluar PK-958C53E67CE63802', '2026-11-20 23:04:45'),
(48, 2, 'Login', '2026-11-21 19:23:36'),
(49, 3, 'Login', '2026-11-21 19:23:41'),
(50, 2, 'Ubah area parkir #1', '2026-11-21 19:24:10'),
(51, 3, 'Parkir masuk PK-240A8072C9D946BA', '2026-11-21 19:27:04'),
(52, 3, 'Pembayaran PK-240A8072C9D946BA', '2026-11-21 19:27:32'),
(53, 3, 'Parkir keluar PK-240A8072C9D946BA', '2026-11-21 19:28:06'),
(54, 2, 'Ubah area parkir #1', '2026-11-21 19:28:45'),
(55, 2, 'Ubah area parkir #1', '2026-11-21 19:28:52'),
(56, 2, 'Ubah area parkir #1', '2026-11-21 19:37:34'),
(57, 3, 'Parkir masuk PK-2C45FAFB7D582014', '2026-11-21 19:37:52'),
(58, 4, 'Login', '2026-11-21 19:41:17'),
(59, 3, 'Login', '2026-12-08 22:41:48'),
(60, 3, 'Logout', '2026-12-08 22:44:03'),
(61, 4, 'Login', '2026-12-08 22:44:59'),
(62, 4, 'Logout', '2026-12-08 22:48:30'),
(63, 3, 'Login', '2026-12-08 22:48:36'),
(64, 3, 'Logout', '2026-12-08 22:52:02'),
(65, 2, 'Login', '2026-12-08 22:52:30'),
(66, 2, 'Logout', '2026-12-08 22:59:09'),
(67, 3, 'Login', '2026-12-08 22:59:25'),
(68, 3, 'Login', '2026-12-08 22:59:32'),
(69, 3, 'Logout', '2026-12-08 23:00:50'),
(70, 3, 'Login', '2026-12-08 23:00:52'),
(71, 3, 'Logout', '2026-12-08 23:01:06'),
(72, 2, 'Login', '2026-12-08 23:01:09'),
(73, 3, 'Login', '2026-12-08 23:03:05'),
(74, 3, 'Parkir masuk PK-32430C13FC7B2219', '2026-12-08 23:09:23'),
(75, 3, 'Login', '2026-12-08 23:13:02'),
(76, 3, 'Pembayaran PK-32430C13FC7B2219', '2026-12-08 23:13:47'),
(77, 3, 'Login', '2026-12-08 23:14:53'),
(78, 3, 'Parkir keluar PK-32430C13FC7B2219', '2026-12-08 23:15:52'),
(79, 3, 'Logout', '2026-12-08 23:15:59'),
(80, 4, 'Login', '2026-12-08 23:16:36'),
(81, 4, 'Logout', '2026-12-08 23:18:01'),
(82, 3, 'Login', '2026-12-08 23:18:15'),
(83, 3, 'Logout', '2026-12-08 23:19:13'),
(84, 2, 'Login', '2026-12-08 23:19:38'),
(85, 2, 'Nonaktifkan user #5', '2026-12-08 23:20:02'),
(86, 2, 'Ubah user #5', '2026-12-08 23:21:22'),
(87, 2, 'Ubah user #5', '2026-12-08 23:21:30'),
(88, 2, 'Hapus kendaraan B1234ABC', '2026-12-08 23:22:39'),
(89, 2, 'Hapus kendaraan B5678XYZ', '2026-12-08 23:22:45'),
(90, 2, 'Logout', '2026-12-08 23:23:18'),
(91, 3, 'Login', '2026-12-09 12:04:09'),
(92, 3, 'Pembayaran PK-2C45FAFB7D582014', '2026-12-09 12:07:12'),
(93, 3, 'Parkir keluar PK-2C45FAFB7D582014', '2026-12-09 12:08:18'),
(94, 3, 'Logout', '2026-12-09 12:08:47'),
(95, 2, 'Login', '2026-12-09 12:09:12'),
(96, 2, 'Logout', '2026-12-09 12:10:32'),
(97, 4, 'Login', '2026-12-09 12:11:00'),
(98, 4, 'Logout', '2026-12-09 12:23:06'),
(99, 2, 'Login', '2026-12-09 12:23:10'),
(100, 2, 'Ubah user #4', '2026-12-09 12:23:48'),
(101, 2, 'Logout', '2026-12-09 12:24:04'),
(102, 3, 'Login', '2026-12-09 12:24:53'),
(103, 3, 'Parkir masuk PK-DE0EC85FB06FDADA', '2026-12-09 12:26:56'),
(104, 3, 'Pembayaran PK-DE0EC85FB06FDADA', '2026-12-09 12:50:31'),
(105, 3, 'Parkir keluar PK-DE0EC85FB06FDADA', '2026-12-09 12:52:11'),
(106, 3, 'Parkir masuk PK-78F1BD10C633FA16', '2026-12-09 12:52:25'),
(107, 3, 'Pembayaran PK-78F1BD10C633FA16', '2026-12-09 12:53:06'),
(108, 3, 'Parkir keluar PK-78F1BD10C633FA16', '2026-12-09 12:53:14'),
(109, 3, 'Logout', '2026-12-09 12:53:18'),
(110, 4, 'Login', '2026-12-09 12:53:21'),
(111, 4, 'Logout', '2026-12-09 12:58:09'),
(112, 2, 'Login', '2026-12-09 12:58:14'),
(113, 2, 'Logout', '2026-12-09 13:08:30'),
(114, 2, 'Login', '2026-12-09 13:09:06'),
(115, 2, 'Logout', '2026-12-09 13:09:28'),
(116, 4, 'Login', '2026-12-09 13:09:35'),
(117, 4, 'Logout', '2026-12-09 13:09:58'),
(118, 3, 'Login', '2026-12-09 13:10:06'),
(119, 3, 'Logout', '2026-12-09 13:10:28'),
(120, 2, 'Login', '2026-12-09 13:10:33'),
(121, 2, 'Login', '2026-12-09 19:41:26'),
(122, 2, 'Tambah area parkir #5', '2026-12-09 19:42:25'),
(123, 2, 'Hapus area parkir #5', '2026-12-09 19:42:28'),
(124, 2, 'Logout', '2026-12-09 19:43:46'),
(125, 3, 'Login', '2026-12-09 19:43:51'),
(126, 3, 'Logout', '2026-12-09 19:44:38'),
(127, 4, 'Login', '2026-12-09 19:44:42'),
(128, 4, 'Logout', '2026-12-09 19:45:42'),
(129, 2, 'Login', '2026-12-09 19:45:46'),
(130, 2, 'Logout', '2026-12-09 19:46:28'),
(131, 2, 'Login', '2026-12-09 19:47:33'),
(132, 2, 'Tambah user #8', '2026-12-09 19:48:49'),
(133, 2, 'Logout', '2026-12-09 19:49:09'),
(134, 8, 'Login', '2026-12-09 19:49:31'),
(135, 8, 'Logout', '2026-12-09 19:49:46'),
(136, 2, 'Login', '2026-12-09 19:49:49'),
(137, 2, 'Ubah user #8', '2026-12-09 19:50:06'),
(138, 2, 'Logout', '2026-12-09 19:50:09'),
(139, 2, 'Login', '2026-12-09 19:50:47'),
(140, 2, 'Logout', '2026-12-09 20:25:19'),
(141, 3, 'Login', '2026-12-09 20:25:29'),
(142, 3, 'Logout', '2026-12-09 20:25:32'),
(143, 2, 'Login', '2026-12-09 20:25:44'),
(144, 2, 'Tambah kendaraan B9944QER', '2026-12-09 20:28:17'),
(145, 2, 'Hapus kendaraan B9944QER', '2026-12-09 20:28:21'),
(146, 2, 'Tambah user #9', '2026-12-09 20:57:15'),
(147, 2, 'Nonaktifkan user #9', '2026-12-09 20:57:25'),
(148, 2, 'Tambah user #10', '2026-12-09 21:33:17'),
(149, 2, 'Hapus permanen user #10', '2026-12-09 21:33:29'),
(150, 4, 'Login', '2026-12-09 21:57:19'),
(151, 4, 'Logout', '2026-12-09 22:55:40'),
(152, 2, 'Login', '2026-12-09 22:55:58'),
(153, 2, 'Logout', '2026-12-09 22:59:17'),
(154, 3, 'Login', '2026-12-09 22:59:30'),
(155, 3, 'Logout', '2026-12-09 22:59:46'),
(156, 3, 'Login', '2026-12-09 23:05:06'),
(157, 2, 'Login', '2026-12-10 07:21:04'),
(158, 2, 'Tambah user #11', '2026-12-10 07:21:49'),
(159, 2, 'Ubah user #8', '2026-12-10 07:22:17'),
(160, 2, 'Nonaktifkan user #8', '2026-12-10 07:22:20'),
(161, 2, 'Logout', '2026-12-10 07:23:25'),
(162, 4, 'Login', '2026-12-10 07:23:29'),
(163, 4, 'Logout', '2026-12-10 07:24:30'),
(164, 3, 'Login', '2026-12-10 07:24:35'),
(165, 3, 'Parkir masuk PK-C525869533EA0773', '2026-12-10 07:25:38'),
(166, 3, 'Logout', '2026-12-10 07:26:03'),
(167, 2, 'Login', '2026-12-10 07:26:07'),
(168, 2, 'Logout', '2026-12-10 07:26:22'),
(169, 3, 'Login', '2026-12-10 07:26:25'),
(170, 3, 'Logout', '2026-12-10 07:26:37'),
(171, 2, 'Login', '2026-12-10 07:26:43'),
(172, 2, 'Logout', '2026-12-10 07:26:52'),
(173, 3, 'Login', '2026-12-10 07:26:55'),
(174, 3, 'Pembayaran PK-C525869533EA0773', '2026-12-10 07:28:14'),
(175, 3, 'Parkir keluar PK-C525869533EA0773', '2026-12-10 07:28:28'),
(176, 3, 'Logout', '2026-12-10 07:28:34'),
(177, 2, 'Login', '2026-12-10 07:28:36'),
(178, 2, 'Logout', '2026-12-10 07:29:05'),
(179, 4, 'Login', '2026-12-10 07:29:08'),
(180, 4, 'Logout', '2026-12-10 07:29:38'),
(181, 2, 'Login', '2026-12-10 07:59:47'),
(182, 2, 'Logout', '2026-12-10 08:37:28');

-- --------------------------------------------------------

--
-- Table structure for table `tb_tarif`
--

CREATE TABLE `tb_tarif` (
  `id_tarif` int(11) NOT NULL,
  `jenis_kendaraan` enum('motor','mobil','lainnya') NOT NULL,
  `tarif_per_jam` decimal(10,0) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_tarif`
--

INSERT INTO `tb_tarif` (`id_tarif`, `jenis_kendaraan`, `tarif_per_jam`) VALUES
(1, 'motor', 3000),
(2, 'mobil', 5000);

-- --------------------------------------------------------

--
-- Table structure for table `tb_transaksi`
--

CREATE TABLE `tb_transaksi` (
  `id_parkir` int(11) NOT NULL,
  `id_kendaraan` int(11) NOT NULL,
  `waktu_masuk` datetime NOT NULL,
  `waktu_keluar` datetime DEFAULT NULL,
  `id_tarif` int(11) NOT NULL,
  `durasi_jam` int(11) DEFAULT NULL,
  `biaya_total` decimal(10,0) DEFAULT NULL,
  `status` enum('masuk','keluar') NOT NULL DEFAULT 'masuk',
  `id_user` int(11) NOT NULL,
  `id_area` int(11) NOT NULL,
  `nomor_karcis` varchar(30) DEFAULT NULL,
  `nomor_slot` int(11) DEFAULT NULL,
  `tarif_saat_masuk` decimal(10,0) DEFAULT NULL,
  `uang_bayar` decimal(12,0) DEFAULT NULL,
  `waktu_bayar` datetime DEFAULT NULL,
  `slot_aktif` int(11) GENERATED ALWAYS AS (case when `status` = 'masuk' then `nomor_slot` else NULL end) STORED,
  `kendaraan_aktif` int(11) GENERATED ALWAYS AS (case when `status` = 'masuk' then `id_kendaraan` else NULL end) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_transaksi`
--

INSERT INTO `tb_transaksi` (`id_parkir`, `id_kendaraan`, `waktu_masuk`, `waktu_keluar`, `id_tarif`, `durasi_jam`, `biaya_total`, `status`, `id_user`, `id_area`, `nomor_karcis`, `nomor_slot`, `tarif_saat_masuk`, `uang_bayar`, `waktu_bayar`) VALUES
(1, 4, '2026-11-19 20:52:50', '2026-11-19 21:53:00', 1, 1, 3000, 'keluar', 3, 1, 'PK-08BD5159830A9256', 1, 3000, 3000, '2026-11-19 21:38:18'),
(2, 5, '2026-11-19 20:54:24', '2026-11-19 21:53:07', 2, 1, 5000, 'keluar', 3, 2, 'PK-DB86EE7FFE323CB0', 1, 5000, 5000, '2026-11-19 21:39:05'),
(3, 6, '2026-11-20 23:02:20', '2026-11-20 23:04:45', 1, 1, 3000, 'keluar', 3, 1, 'PK-958C53E67CE63802', 1, 3000, 3000, '2026-11-20 23:03:53'),
(4, 7, '2026-11-21 19:27:04', '2026-11-21 19:28:06', 1, 1, 3000, 'keluar', 3, 1, 'PK-240A8072C9D946BA', 50, 3000, 3000, '2026-11-21 19:27:32'),
(5, 7, '2026-11-21 19:37:52', '2026-12-09 12:08:18', 1, 425, 1275000, 'keluar', 3, 1, 'PK-2C45FAFB7D582014', 50, 3000, 1275000, '2026-12-09 12:07:12'),
(6, 8, '2026-12-08 23:09:23', '2026-12-08 23:15:52', 1, 1, 3000, 'keluar', 3, 1, 'PK-32430C13FC7B2219', 1, 3000, 3000, '2026-12-08 23:13:47'),
(7, 9, '2026-12-09 12:26:56', '2026-12-09 12:52:11', 2, 1, 5000, 'keluar', 3, 2, 'PK-DE0EC85FB06FDADA', 1, 5000, 5000, '2026-12-09 12:50:31'),
(8, 10, '2026-12-09 12:52:25', '2026-12-09 12:53:14', 1, 1, 3000, 'keluar', 3, 1, 'PK-78F1BD10C633FA16', 1, 3000, 3000, '2026-12-09 12:53:06'),
(9, 12, '2026-12-10 07:25:38', '2026-12-10 07:28:28', 1, 1, 3000, 'keluar', 3, 1, 'PK-C525869533EA0773', 5, 3000, 3000, '2026-12-10 07:28:14');

-- --------------------------------------------------------

--
-- Table structure for table `tb_user`
--

CREATE TABLE `tb_user` (
  `id_user` int(11) NOT NULL,
  `nama_lengkap` varchar(50) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','petugas','owner') NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `token_version` int(11) NOT NULL DEFAULT 0,
  `boleh_hapus_baru` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tb_user`
--

INSERT INTO `tb_user` (`id_user`, `nama_lengkap`, `username`, `password`, `role`, `status_aktif`, `token_version`, `boleh_hapus_baru`) VALUES
(2, 'Administrator', 'admin', '$2a$12$2fAOiROyGTxJ0HV7L2hYSOfGK5P6kHWKgyEzkS4Hstsly.ztzcxFO', 'admin', 1, 18, 0),
(3, 'Petugas Parkir', 'petugas', '$2a$12$px91GcxDs9Lq9mJ1ih4ba.BT8tdrFDYGJt09nPt3jen2t4NhVV5ju', 'petugas', 1, 15, 0),
(4, 'Pemilik Parkir', 'owner', '$2a$12$kGAAJKR5sySmmeJhL4bY2.QsC3dVnh65y6IUlEfnd.cfevqQYko/6', 'owner', 1, 10, 0),
(8, 'intan', 'petugasbaru', '$2a$12$bzefa/boDb.A9U9h1XeDm.OcSmFLZ1uuPRiM/Np6FtYbjHTynauza', 'petugas', 0, 4, 0),
(11, 'luna', 'petugasneww', '$2a$12$rohaxtX9tWtf8WlXmuXR2OGiVV3iZShUbkyfKELruO.OhVoaGBmMG', 'petugas', 1, 0, 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tb_area_parkir`
--
ALTER TABLE `tb_area_parkir`
  ADD PRIMARY KEY (`id_area`);

--
-- Indexes for table `tb_kendaraan`
--
ALTER TABLE `tb_kendaraan`
  ADD PRIMARY KEY (`id_kendaraan`),
  ADD UNIQUE KEY `plat_nomor` (`plat_nomor`),
  ADD KEY `fk_kendaraan_user` (`id_user`);

--
-- Indexes for table `tb_log_aktivitas`
--
ALTER TABLE `tb_log_aktivitas`
  ADD PRIMARY KEY (`id_log`),
  ADD KEY `idx_log_waktu` (`waktu_aktivitas`),
  ADD KEY `fk_log_user` (`id_user`);

--
-- Indexes for table `tb_tarif`
--
ALTER TABLE `tb_tarif`
  ADD PRIMARY KEY (`id_tarif`),
  ADD UNIQUE KEY `jenis_kendaraan` (`jenis_kendaraan`);

--
-- Indexes for table `tb_transaksi`
--
ALTER TABLE `tb_transaksi`
  ADD PRIMARY KEY (`id_parkir`),
  ADD UNIQUE KEY `uq_nomor_karcis` (`nomor_karcis`),
  ADD UNIQUE KEY `uq_slot_aktif` (`id_area`,`slot_aktif`),
  ADD UNIQUE KEY `uq_kendaraan_aktif` (`kendaraan_aktif`),
  ADD KEY `idx_transaksi_status_waktu` (`status`,`waktu_masuk`),
  ADD KEY `fk_transaksi_kendaraan` (`id_kendaraan`),
  ADD KEY `fk_transaksi_tarif` (`id_tarif`),
  ADD KEY `fk_transaksi_user` (`id_user`);

--
-- Indexes for table `tb_user`
--
ALTER TABLE `tb_user`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `tb_area_parkir`
--
ALTER TABLE `tb_area_parkir`
  MODIFY `id_area` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `tb_kendaraan`
--
ALTER TABLE `tb_kendaraan`
  MODIFY `id_kendaraan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `tb_log_aktivitas`
--
ALTER TABLE `tb_log_aktivitas`
  MODIFY `id_log` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=183;

--
-- AUTO_INCREMENT for table `tb_tarif`
--
ALTER TABLE `tb_tarif`
  MODIFY `id_tarif` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `tb_transaksi`
--
ALTER TABLE `tb_transaksi`
  MODIFY `id_parkir` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `tb_user`
--
ALTER TABLE `tb_user`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `tb_kendaraan`
--
ALTER TABLE `tb_kendaraan`
  ADD CONSTRAINT `fk_kendaraan_user` FOREIGN KEY (`id_user`) REFERENCES `tb_user` (`id_user`);

--
-- Constraints for table `tb_log_aktivitas`
--
ALTER TABLE `tb_log_aktivitas`
  ADD CONSTRAINT `fk_log_user` FOREIGN KEY (`id_user`) REFERENCES `tb_user` (`id_user`);

--
-- Constraints for table `tb_transaksi`
--
ALTER TABLE `tb_transaksi`
  ADD CONSTRAINT `fk_transaksi_area` FOREIGN KEY (`id_area`) REFERENCES `tb_area_parkir` (`id_area`),
  ADD CONSTRAINT `fk_transaksi_kendaraan` FOREIGN KEY (`id_kendaraan`) REFERENCES `tb_kendaraan` (`id_kendaraan`),
  ADD CONSTRAINT `fk_transaksi_tarif` FOREIGN KEY (`id_tarif`) REFERENCES `tb_tarif` (`id_tarif`),
  ADD CONSTRAINT `fk_transaksi_user` FOREIGN KEY (`id_user`) REFERENCES `tb_user` (`id_user`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
