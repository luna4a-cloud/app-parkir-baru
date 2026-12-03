
const pool = require("../config/database");
const logActivity = require("../utils/logActivity");

// ==========================================
// FUNGSI VALIDASI
// ==========================================

// Validasi ID area
function validId(value) {
  const id = Number(value);

  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    String(id) !== String(value)
  ) {
    return null;
  }

  return id;
}

// Validasi data area parkir
function validateArea(data, isUpdate = false) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Body harus berupa objek JSON";
  }

  const allowedFields = [
    "nama_area",
    "kapasitas"
  ];

  const keys = Object.keys(data);

  if (
    keys.length === 0 ||
    keys.some(key => !allowedFields.includes(key))
  ) {
    return "Data kosong atau terdapat field tidak dikenal";
  }

  if (
    !isUpdate &&
    allowedFields.some(
      key => !Object.hasOwn(data, key)
    )
  ) {
    return "Nama area dan kapasitas wajib diisi";
  }

  if (Object.hasOwn(data, "nama_area")) {
    if (
      typeof data.nama_area !== "string" ||
      data.nama_area.trim().length === 0 ||
      data.nama_area.trim().length > 50
    ) {
      return "Nama area harus 1 sampai 50 karakter";
    }
  }

  if (Object.hasOwn(data, "kapasitas")) {
    if (
      typeof data.kapasitas !== "number" ||
      !Number.isSafeInteger(data.kapasitas) ||
      data.kapasitas <= 0 ||
      data.kapasitas > 1000000
    ) {
      return "Kapasitas harus bilangan bulat positif maksimal 1000000";
    }
  }

  return null;
}

// Mencatat aktivitas Admin
async function catatLog(idUser, aktivitas) {
  try {
    await logActivity(idUser, aktivitas);
  } catch (error) {
    console.error(
      "Gagal mencatat log aktivitas:",
      error.message
    );
  }
}

// ==========================================
// 1. GET SEMUA AREA PARKIR
// GET /api/area-parkir
// ==========================================

async function getAllArea(req, res, next) {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Page atau limit tidak valid"
      });
    }

    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
      return res.status(400).json({
        message: "Page terlalu besar"
      });
    }

    const [rows] = await pool.query(
      `SELECT
        id_area,
        nama_area,
        kapasitas,
        terisi,
        (kapasitas - terisi) AS tersedia
       FROM tb_area_parkir
       ORDER BY id_area ASC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const [[count]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM tb_area_parkir`
    );

    return res.status(200).json({
      message: "Data area parkir berhasil diambil",
      data: rows,
      pagination: {
        page,
        limit,
        total: count.total
      }
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 2. GET DETAIL AREA PARKIR
// GET /api/area-parkir/:id
// ==========================================

async function getAreaById(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID area tidak valid"
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT
        id_area,
        nama_area,
        kapasitas,
        terisi,
        (kapasitas - terisi) AS tersedia
       FROM tb_area_parkir
       WHERE id_area = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Area parkir tidak ditemukan"
      });
    }

    return res.status(200).json({
      message: "Detail area parkir berhasil diambil",
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 3. TAMBAH AREA PARKIR
// POST /api/area-parkir
// ==========================================

async function createArea(req, res, next) {
  const validationError = validateArea(req.body);

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  const namaArea = req.body.nama_area.trim();
  const kapasitas = req.body.kapasitas;

  try {
    const [existing] = await pool.execute(
      `SELECT id_area
       FROM tb_area_parkir
       WHERE nama_area = ?
       LIMIT 1`,
      [namaArea]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Nama area parkir sudah digunakan"
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO tb_area_parkir
       (nama_area, kapasitas, terisi)
       VALUES (?, ?, 0)`,
      [namaArea, kapasitas]
    );

    await catatLog(
      req.user.id_user,
      `Tambah area parkir #${result.insertId}`
    );

    return res.status(201).json({
      message: "Area parkir berhasil ditambahkan",
      data: {
        id_area: result.insertId,
        nama_area: namaArea,
        kapasitas,
        terisi: 0,
        tersedia: kapasitas
      }
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 4. UBAH AREA PARKIR
// PUT /api/area-parkir/:id
// ==========================================

async function updateArea(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID area tidak valid"
    });
  }

  const validationError = validateArea(
    req.body,
    true
  );

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existing] = await connection.execute(
      `SELECT *
       FROM tb_area_parkir
       WHERE id_area = ?
       FOR UPDATE`,
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Area parkir tidak ditemukan"
      });
    }

    const current = existing[0];

    const namaBaru =
      req.body.nama_area !== undefined
        ? req.body.nama_area.trim()
        : current.nama_area;

    const kapasitasBaru =
      req.body.kapasitas !== undefined
        ? req.body.kapasitas
        : current.kapasitas;

    // Kapasitas tidak boleh lebih kecil
    // dari jumlah kendaraan yang sedang parkir
    if (kapasitasBaru < current.terisi) {
      await connection.rollback();

      return res.status(400).json({
        message:
          "Kapasitas tidak boleh lebih kecil dari jumlah kendaraan yang sedang parkir"
      });
    }

    // Sprint 3: nomor slot terbesar yang masih aktif tidak boleh hilang
    // akibat pengurangan kapasitas. Kunci area di atas mencegah bentrok
    // dengan parkir masuk/keluar yang mengunci area yang sama.
    const [[slotInfo]] = await connection.execute(
      `SELECT COALESCE(MAX(nomor_slot), 0) AS slot_tertinggi,
              COUNT(*) AS jumlah_aktif
       FROM tb_transaksi
       WHERE id_area = ? AND status = 'masuk'`,
      [id]
    );

    const slotTertinggi = Number(slotInfo.slot_tertinggi);
    const jumlahAktif = Number(slotInfo.jumlah_aktif);

    if (kapasitasBaru < slotTertinggi) {
      await connection.rollback();
      return res.status(409).json({
        message: `Kapasitas tidak boleh kurang dari nomor slot aktif tertinggi (${slotTertinggi})`
      });
    }

    // Sprint 3 mencari area berdasarkan nama "Area Motor" / "Area Mobil".
    // Kedua nama inti ini tidak boleh diganti agar transaksi tetap berjalan.
    if (
      namaBaru !== current.nama_area &&
      ["Area Motor", "Area Mobil"].includes(current.nama_area)
    ) {
      await connection.rollback();
      return res.status(409).json({
        message: "Nama Area Motor atau Area Mobil tidak boleh diubah karena digunakan sistem transaksi"
      });
    }

    // Untuk area lain, jangan mengganti nama ketika ada kendaraan aktif.
    if (namaBaru !== current.nama_area && jumlahAktif > 0) {
      await connection.rollback();
      return res.status(409).json({
        message: "Nama area tidak boleh diubah saat masih ada kendaraan parkir"
      });
    }

    const [duplicate] = await connection.execute(
      `SELECT id_area
       FROM tb_area_parkir
       WHERE nama_area = ?
       AND id_area <> ?
       LIMIT 1`,
      [namaBaru, id]
    );

    if (duplicate.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message: "Nama area sudah digunakan"
      });
    }

    await connection.execute(
      `UPDATE tb_area_parkir
       SET nama_area = ?,
           kapasitas = ?
       WHERE id_area = ?`,
      [namaBaru, kapasitasBaru, id]
    );

    await connection.commit();

    await catatLog(
      req.user.id_user,
      `Ubah area parkir #${id}`
    );

    return res.status(200).json({
      message: "Area parkir berhasil diperbarui",
      data: {
        id_area: id,
        nama_area: namaBaru,
        kapasitas: kapasitasBaru,
        terisi: current.terisi,
        tersedia: kapasitasBaru - current.terisi
      }
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// ==========================================
// 5. HAPUS AREA PARKIR
// DELETE /api/area-parkir/:id
// ==========================================

async function deleteArea(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID area tidak valid"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existing] = await connection.execute(
      `SELECT id_area, nama_area, terisi
       FROM tb_area_parkir
       WHERE id_area = ?
       FOR UPDATE`,
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Area parkir tidak ditemukan"
      });
    }

    if (existing[0].terisi > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Area tidak dapat dihapus karena masih terdapat kendaraan parkir"
      });
    }

    // Jangan menghapus area yang mempunyai
    // riwayat transaksi parkir
    const [transactions] = await connection.execute(
      `SELECT id_parkir
       FROM tb_transaksi
       WHERE id_area = ?
       LIMIT 1`,
      [id]
    );

    if (transactions.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Area tidak dapat dihapus karena sudah digunakan dalam transaksi"
      });
    }

    await connection.execute(
      `DELETE FROM tb_area_parkir
       WHERE id_area = ?`,
      [id]
    );

    await connection.commit();

    await catatLog(
      req.user.id_user,
      `Hapus area parkir #${id}`
    );

    return res.status(200).json({
      message: "Area parkir berhasil dihapus"
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Area masih digunakan dalam transaksi parkir"
      });
    }

    next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = {
  getAllArea,
  getAreaById,
  createArea,
  updateArea,
  deleteArea
};
