
const pool = require("../config/database");
const logActivity = require("../utils/logActivity");

// ==========================================
// KONFIGURASI JENIS KENDARAAN
// ==========================================

const JENIS_KENDARAAN = ["motor", "mobil"];

// Tarif awal aplikasi parkir
const TARIF_DEFAULT = {
  motor: 3000,
  mobil: 5000
};

// ==========================================
// FUNGSI VALIDASI
// ==========================================

// Memvalidasi ID tarif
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

// Memvalidasi input tarif
function validateTarif(data, isUpdate = false) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Body harus berupa objek JSON";
  }

  const allowedFields = [
    "jenis_kendaraan",
    "tarif_per_jam"
  ];

  const keys = Object.keys(data);

  if (
    keys.length === 0 ||
    keys.some(key => !allowedFields.includes(key))
  ) {
    return "Data tarif kosong atau terdapat field tidak dikenal";
  }

  if (
    !isUpdate &&
    allowedFields.some(
      key => !Object.hasOwn(data, key)
    )
  ) {
    return "Jenis kendaraan dan tarif per jam wajib diisi";
  }

  if (
    Object.hasOwn(data, "jenis_kendaraan") &&
    !JENIS_KENDARAAN.includes(
      data.jenis_kendaraan
    )
  ) {
    return "Jenis kendaraan hanya boleh motor atau mobil";
  }

  if (Object.hasOwn(data, "tarif_per_jam")) {
    const tarif = data.tarif_per_jam;

    if (
      typeof tarif !== "number" ||
      !Number.isSafeInteger(tarif) ||
      tarif <= 0 ||
      tarif > 9999999999
    ) {
      return "Tarif harus berupa angka bulat positif";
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
      "Gagal mencatat log:",
      error.message
    );
  }
}

// ==========================================
// 1. GET SEMUA TARIF
// GET /api/tarif
// ==========================================

async function getAllTarif(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
        id_tarif,
        jenis_kendaraan,
        tarif_per_jam
       FROM tb_tarif
       WHERE jenis_kendaraan IN ('motor', 'mobil')
       ORDER BY id_tarif ASC`
    );

    return res.status(200).json({
      message: "Data tarif berhasil diambil",
      data: rows
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 2. GET DETAIL TARIF
// GET /api/tarif/:id
// ==========================================

async function getTarifById(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID tarif tidak valid"
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT
        id_tarif,
        jenis_kendaraan,
        tarif_per_jam
       FROM tb_tarif
       WHERE id_tarif = ?
       AND jenis_kendaraan IN ('motor', 'mobil')`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Tarif tidak ditemukan"
      });
    }

    return res.status(200).json({
      message: "Detail tarif berhasil diambil",
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 3. TAMBAH TARIF
// POST /api/tarif
// ==========================================

async function createTarif(req, res, next) {
  const validationError = validateTarif(
    req.body
  );

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  const {
    jenis_kendaraan,
    tarif_per_jam
  } = req.body;

  try {
    // Mencegah tarif ganda untuk jenis yang sama
    const [existing] = await pool.execute(
      `SELECT id_tarif
       FROM tb_tarif
       WHERE jenis_kendaraan = ?
       LIMIT 1`,
      [jenis_kendaraan]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message:
          "Jenis kendaraan sudah memiliki tarif. Gunakan PUT untuk mengubah tarif."
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO tb_tarif
       (jenis_kendaraan, tarif_per_jam)
       VALUES (?, ?)`,
      [jenis_kendaraan, tarif_per_jam]
    );

    await catatLog(
      req.user.id_user,
      `Menambahkan tarif ${jenis_kendaraan}`
    );

    return res.status(201).json({
      message: "Tarif berhasil ditambahkan",
      data: {
        id_tarif: result.insertId,
        jenis_kendaraan,
        tarif_per_jam
      }
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message:
          "Jenis kendaraan sudah memiliki tarif"
      });
    }

    next(error);
  }
}

// ==========================================
// 4. UBAH TARIF
// PUT /api/tarif/:id
// ==========================================

async function updateTarif(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID tarif tidak valid"
    });
  }

  const validationError = validateTarif(
    req.body,
    true
  );

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  try {
    const [existing] = await pool.execute(
      `SELECT *
       FROM tb_tarif
       WHERE id_tarif = ?
       AND jenis_kendaraan IN ('motor', 'mobil')`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        message: "Tarif tidak ditemukan"
      });
    }

    const jenisBaru =
      req.body.jenis_kendaraan ??
      existing[0].jenis_kendaraan;

    const tarifBaru =
      req.body.tarif_per_jam ??
      Number(existing[0].tarif_per_jam);

    // Mencegah jenis kendaraan duplikat
    const [duplicate] = await pool.execute(
      `SELECT id_tarif
       FROM tb_tarif
       WHERE jenis_kendaraan = ?
       AND id_tarif <> ?
       LIMIT 1`,
      [jenisBaru, id]
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        message:
          "Jenis kendaraan tersebut sudah memiliki tarif"
      });
    }

    await pool.execute(
      `UPDATE tb_tarif
       SET jenis_kendaraan = ?,
           tarif_per_jam = ?
       WHERE id_tarif = ?`,
      [jenisBaru, tarifBaru, id]
    );

    await catatLog(
      req.user.id_user,
      `Mengubah tarif ${jenisBaru}`
    );

    return res.status(200).json({
      message: "Tarif berhasil diperbarui",
      data: {
        id_tarif: id,
        jenis_kendaraan: jenisBaru,
        tarif_per_jam: tarifBaru
      }
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message:
          "Jenis kendaraan sudah memiliki tarif"
      });
    }

    next(error);
  }
}

// ==========================================
// 5. HAPUS TARIF
// DELETE /api/tarif/:id
// ==========================================

async function deleteTarif(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID tarif tidak valid"
    });
  }

  try {
    const [existing] = await pool.execute(
      `SELECT jenis_kendaraan
       FROM tb_tarif
       WHERE id_tarif = ?
       AND jenis_kendaraan IN ('motor', 'mobil')`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        message: "Tarif tidak ditemukan"
      });
    }

    // Cek apakah tarif pernah digunakan
    const [transactions] = await pool.execute(
      `SELECT id_parkir
       FROM tb_transaksi
       WHERE id_tarif = ?
       LIMIT 1`,
      [id]
    );

    if (transactions.length > 0) {
      return res.status(409).json({
        message:
          "Tarif tidak dapat dihapus karena sudah digunakan dalam transaksi parkir"
      });
    }

    await pool.execute(
      `DELETE FROM tb_tarif
       WHERE id_tarif = ?`,
      [id]
    );

    await catatLog(
      req.user.id_user,
      `Menghapus tarif ${existing[0].jenis_kendaraan}`
    );

    return res.status(200).json({
      message: "Tarif berhasil dihapus"
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Tarif masih digunakan oleh transaksi parkir"
      });
    }

    next(error);
  }
}

module.exports = {
  getAllTarif,
  getTarifById,
  createTarif,
  updateTarif,
  deleteTarif
};
