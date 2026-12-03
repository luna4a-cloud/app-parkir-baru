
const pool = require("../config/database");

// ==========================================
// FUNGSI PENDUKUNG
// ==========================================

function kirimError(res, status, message) {
  return res.status(status).json({
    success: false,
    message
  });
}

function tanggalValid(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const [tahun, bulan, hari] = value.split("-").map(Number);

  const date = new Date(Date.UTC(tahun, bulan - 1, hari));

  return (
    date.getUTCFullYear() === tahun &&
    date.getUTCMonth() + 1 === bulan &&
    date.getUTCDate() === hari
  );
}

function bacaPeriode(query) {
  const tanggalMulai = query.tanggal_mulai;
  const tanggalSelesai = query.tanggal_selesai;

  if (
    tanggalMulai === undefined &&
    tanggalSelesai === undefined
  ) {
    return {
      tanggal_mulai: null,
      tanggal_selesai: null,
      error: null
    };
  }

  if (
    !tanggalValid(tanggalMulai) ||
    !tanggalValid(tanggalSelesai)
  ) {
    return {
      error:
        "tanggal_mulai dan tanggal_selesai wajib menggunakan format YYYY-MM-DD"
    };
  }

  if (tanggalMulai > tanggalSelesai) {
    return {
      error:
        "Tanggal mulai tidak boleh lebih besar dari tanggal selesai"
    };
  }

  return {
    tanggal_mulai: tanggalMulai,
    tanggal_selesai: tanggalSelesai,
    error: null
  };
}

function buatFilterPeriode(periode) {
  if (!periode.tanggal_mulai) {
    return {
      sql: "",
      params: []
    };
  }

  return {
    sql: `
      AND t.waktu_keluar >= ?
      AND t.waktu_keluar < DATE_ADD(?, INTERVAL 1 DAY)
    `,
    params: [
      periode.tanggal_mulai,
      periode.tanggal_selesai
    ]
  };
}

function formatRupiah(angka) {
  return Number(angka).toLocaleString("id-ID");
}

function formatNominal(nominal) {
  const angka = Number(nominal || 0);

  return {
    angka,
    format: formatRupiah(angka)
  };
}

// ==========================================
// 1. REKAP LAPORAN OWNER
// GET /api/laporan/rekap
// ==========================================

async function getRekap(req, res, next) {
  try {
    const periode = bacaPeriode(req.query);

    if (periode.error) {
      return kirimError(res, 400, periode.error);
    }

    const filter = buatFilterPeriode(periode);

    const [rows] = await pool.execute(
      `SELECT
         COUNT(*) AS total_transaksi,

         COALESCE(
           SUM(
             CASE
               WHEN k.jenis_kendaraan = 'motor'
               THEN 1 ELSE 0
             END
           ), 0
         ) AS total_motor,

         COALESCE(
           SUM(
             CASE
               WHEN k.jenis_kendaraan = 'mobil'
               THEN 1 ELSE 0
             END
           ), 0
         ) AS total_mobil,

         COALESCE(
           SUM(t.biaya_total), 0
         ) AS total_pendapatan,

         COALESCE(
           SUM(
             CASE
               WHEN k.jenis_kendaraan = 'motor'
               THEN t.biaya_total ELSE 0
             END
           ), 0
         ) AS pendapatan_motor,

         COALESCE(
           SUM(
             CASE
               WHEN k.jenis_kendaraan = 'mobil'
               THEN t.biaya_total ELSE 0
             END
           ), 0
         ) AS pendapatan_mobil

       FROM tb_transaksi t
       JOIN tb_kendaraan k
         ON t.id_kendaraan = k.id_kendaraan
       WHERE t.status = 'keluar'
         AND t.waktu_bayar IS NOT NULL
         ${filter.sql}`,
      filter.params
    );

    const data = rows[0];

    const totalPendapatan =
      formatNominal(data.total_pendapatan);

    const pendapatanMotor =
      formatNominal(data.pendapatan_motor);

    const pendapatanMobil =
      formatNominal(data.pendapatan_mobil);

    return res.status(200).json({
      success: true,
      message: "Rekap laporan berhasil diambil",
      periode: {
        tanggal_mulai: periode.tanggal_mulai,
        tanggal_selesai: periode.tanggal_selesai,
        keterangan: periode.tanggal_mulai
          ? "Berdasarkan tanggal keluar"
          : "Seluruh periode"
      },
      data: {
        total_transaksi: Number(data.total_transaksi),
        total_motor: Number(data.total_motor),
        total_mobil: Number(data.total_mobil),

        total_pendapatan: totalPendapatan.angka,
        format_total_pendapatan:
          totalPendapatan.format,

        pendapatan_motor: pendapatanMotor.angka,
        format_pendapatan_motor:
          pendapatanMotor.format,

        pendapatan_mobil: pendapatanMobil.angka,
        format_pendapatan_mobil:
          pendapatanMobil.format
      }
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// 2. DAFTAR TRANSAKSI OWNER
// GET /api/laporan/transaksi
// ==========================================

async function getDaftarTransaksi(req, res, next) {
  try {
    const periode = bacaPeriode(req.query);

    if (periode.error) {
      return kirimError(res, 400, periode.error);
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page <= 0 ||
      !Number.isSafeInteger(limit) ||
      limit <= 0 ||
      limit > 100
    ) {
      return kirimError(
        res,
        400,
        "Page atau limit tidak valid"
      );
    }

    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
      return kirimError(res, 400, "Page terlalu besar");
    }

    const filter = buatFilterPeriode(periode);

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM tb_transaksi t
       WHERE t.status = 'keluar'
         AND t.waktu_bayar IS NOT NULL
         ${filter.sql}`,
      filter.params
    );

    const [rows] = await pool.query(
      `SELECT
         t.id_parkir,
         t.nomor_karcis,
         k.plat_nomor,
         k.jenis_kendaraan,
         k.warna,
         a.nama_area,
         t.nomor_slot,
         t.waktu_masuk,
         t.waktu_bayar,
         t.waktu_keluar,
         t.durasi_jam,
         t.tarif_saat_masuk,
         t.biaya_total,
         t.uang_bayar,
         t.status,
         u.nama_lengkap AS petugas_masuk
       FROM tb_transaksi t
       JOIN tb_kendaraan k
         ON t.id_kendaraan = k.id_kendaraan
       JOIN tb_area_parkir a
         ON t.id_area = a.id_area
       JOIN tb_user u
         ON t.id_user = u.id_user
       WHERE t.status = 'keluar'
         AND t.waktu_bayar IS NOT NULL
         ${filter.sql}
       ORDER BY t.waktu_keluar DESC, t.id_parkir DESC
       LIMIT ? OFFSET ?`,
      [...filter.params, limit, offset]
    );

    const data = rows.map(row => ({
      ...row,
      biaya_total: Number(row.biaya_total),
      format_biaya: formatRupiah(row.biaya_total),
      uang_bayar: Number(row.uang_bayar)
    }));

    const total = Number(countRows[0].total);

    return res.status(200).json({
      success: true,
      message: "Daftar transaksi berhasil diambil",
      periode: {
        tanggal_mulai: periode.tanggal_mulai,
        tanggal_selesai: periode.tanggal_selesai
      },
      data,
      pagination: {
        page,
        limit,
        total,
        total_halaman: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    next(error);
  }
}

// ==========================================
// 3. DETAIL TRANSAKSI OWNER
// GET /api/laporan/transaksi/:id
// ==========================================

async function getDetailTransaksi(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      String(id) !== req.params.id
    ) {
      return kirimError(
        res,
        400,
        "ID transaksi tidak valid"
      );
    }

    const [rows] = await pool.execute(
      `SELECT
         t.id_parkir,
         t.nomor_karcis,
         t.id_kendaraan,
         k.plat_nomor,
         k.jenis_kendaraan,
         k.warna,
         t.id_area,
         a.nama_area,
         t.nomor_slot,
         t.waktu_masuk,
         t.waktu_bayar,
         t.waktu_keluar,
         t.durasi_jam,
         t.tarif_saat_masuk,
         t.biaya_total,
         t.uang_bayar,
         t.status,
         t.id_user,
         u.nama_lengkap AS petugas_masuk
       FROM tb_transaksi t
       JOIN tb_kendaraan k
         ON t.id_kendaraan = k.id_kendaraan
       JOIN tb_area_parkir a
         ON t.id_area = a.id_area
       JOIN tb_user u
         ON t.id_user = u.id_user
       WHERE t.id_parkir = ?
         AND t.status = 'keluar'
         AND t.waktu_bayar IS NOT NULL`,
      [id]
    );

    if (rows.length === 0) {
      return kirimError(
        res,
        404,
        "Transaksi selesai tidak ditemukan"
      );
    }

    const data = rows[0];

    return res.status(200).json({
      success: true,
      message: "Detail transaksi berhasil diambil",
      data: {
        ...data,
        biaya_total: Number(data.biaya_total),
        format_biaya: formatRupiah(data.biaya_total),
        uang_bayar: Number(data.uang_bayar),
        status_pembayaran: "lunas",
        kode_slot:
          (data.jenis_kendaraan === "motor" ? "M" : "A") +
          String(data.nomor_slot).padStart(2, "0")
      }
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  getRekap,
  getDaftarTransaksi,
  getDetailTransaksi
};
