
const pool = require("../config/database");
const logActivity = require("../utils/logActivity");

const JENIS_KENDARAAN = ["motor", "mobil"];

const FIELDS = `
  id_kendaraan,
  plat_nomor,
  jenis_kendaraan,
  warna,
  id_user
`;

// ==========================================
// FUNGSI VALIDASI
// ==========================================

// Validasi ID kendaraan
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

// Normalisasi plat nomor kendaraan
function normalizePlat(plat) {
  return plat
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

// Validasi data kendaraan
function validateKendaraan(data, isUpdate = false) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Body harus berupa objek JSON";
  }

  const allowedFields = [
    "plat_nomor",
    "jenis_kendaraan",
    "warna"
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
    return "Plat nomor, jenis kendaraan, dan warna wajib diisi";
  }

  // Validasi plat nomor
  if (Object.hasOwn(data, "plat_nomor")) {
    if (typeof data.plat_nomor !== "string") {
      return "Plat nomor harus berupa teks";
    }

    const plat = normalizePlat(data.plat_nomor);

    if (
      plat.length > 15 ||
      !/^[A-Z]{1,2}[0-9]{1,4}[A-Z]{0,3}$/.test(plat)
    ) {
      return "Format plat nomor tidak valid";
    }
  }

  // Validasi jenis kendaraan
  if (Object.hasOwn(data, "jenis_kendaraan")) {
    if (
      !JENIS_KENDARAAN.includes(
        data.jenis_kendaraan
      )
    ) {
      return "Jenis kendaraan hanya boleh motor atau mobil";
    }
  }

  // Validasi warna kendaraan
  if (Object.hasOwn(data, "warna")) {
    if (
      typeof data.warna !== "string" ||
      data.warna.trim().length === 0 ||
      data.warna.trim().length > 20
    ) {
      return "Warna kendaraan harus 1 sampai 20 karakter";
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
// 1. GET SEMUA KENDARAAN
// GET /api/kendaraan
// ==========================================

async function getAllKendaraan(req, res, next) {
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
      `SELECT ${FIELDS}
       FROM tb_kendaraan
       ORDER BY id_kendaraan ASC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const [[count]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM tb_kendaraan`
    );

    return res.status(200).json({
      message: "Data kendaraan berhasil diambil",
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
// 2. GET DETAIL KENDARAAN
// GET /api/kendaraan/:id
// ==========================================

async function getKendaraanById(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID kendaraan tidak valid"
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT ${FIELDS}
       FROM tb_kendaraan
       WHERE id_kendaraan = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Kendaraan tidak ditemukan"
      });
    }

    return res.status(200).json({
      message: "Detail kendaraan berhasil diambil",
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// 3. TAMBAH KENDARAAN
// POST /api/kendaraan
// ==========================================

async function createKendaraan(req, res, next) {
  const validationError = validateKendaraan(
    req.body
  );

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  const platNomor = normalizePlat(
    req.body.plat_nomor
  );

  const jenisKendaraan =
    req.body.jenis_kendaraan;

  const warna = req.body.warna.trim();

  const idUser = req.user.id_user;

  try {
    // Mencegah plat nomor duplikat
    const [existing] = await pool.execute(
      `SELECT id_kendaraan
       FROM tb_kendaraan
       WHERE plat_nomor = ?
       LIMIT 1`,
      [platNomor]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Plat nomor sudah terdaftar"
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO tb_kendaraan
       (plat_nomor, jenis_kendaraan, warna, id_user)
       VALUES (?, ?, ?, ?)`,
      [
        platNomor,
        jenisKendaraan,
        warna,
        idUser
      ]
    );

    await catatLog(
      idUser,
      `Tambah kendaraan ${platNomor}`
    );

    return res.status(201).json({
      message: "Kendaraan berhasil ditambahkan",
      data: {
        id_kendaraan: result.insertId,
        plat_nomor: platNomor,
        jenis_kendaraan: jenisKendaraan,
        warna,
        id_user: idUser
      }
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Plat nomor sudah terdaftar"
      });
    }

    next(error);
  }
}

// ==========================================
// 4. UBAH KENDARAAN
// PUT /api/kendaraan/:id
// ==========================================

async function updateKendaraan(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID kendaraan tidak valid"
    });
  }

  const validationError = validateKendaraan(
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
      `SELECT ${FIELDS}
       FROM tb_kendaraan
       WHERE id_kendaraan = ?
       FOR UPDATE`,
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Kendaraan tidak ditemukan"
      });
    }

    const current = existing[0];

    // Cek apakah kendaraan sedang parkir
    const [active] = await connection.execute(
      `SELECT id_parkir
       FROM tb_transaksi
       WHERE id_kendaraan = ?
       AND status = 'masuk'
       LIMIT 1`,
      [id]
    );

    if (active.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Data kendaraan tidak dapat diubah karena sedang parkir"
      });
    }

    const platBaru =
      req.body.plat_nomor !== undefined
        ? normalizePlat(req.body.plat_nomor)
        : current.plat_nomor;

    const jenisBaru =
      req.body.jenis_kendaraan ??
      current.jenis_kendaraan;

    const warnaBaru =
      req.body.warna !== undefined
        ? req.body.warna.trim()
        : current.warna;

    // Cek plat nomor duplikat
    const [duplicate] = await connection.execute(
      `SELECT id_kendaraan
       FROM tb_kendaraan
       WHERE plat_nomor = ?
       AND id_kendaraan <> ?
       LIMIT 1`,
      [platBaru, id]
    );

    if (duplicate.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Plat nomor sudah digunakan kendaraan lain"
      });
    }

    // Pertahankan identitas kendaraan
    // yang sudah mempunyai riwayat transaksi
    if (
      platBaru !== current.plat_nomor ||
      jenisBaru !== current.jenis_kendaraan
    ) {
      const [history] = await connection.execute(
        `SELECT id_parkir
         FROM tb_transaksi
         WHERE id_kendaraan = ?
         LIMIT 1`,
        [id]
      );

      if (history.length > 0) {
        await connection.rollback();

        return res.status(409).json({
          message:
            "Plat nomor dan jenis kendaraan tidak dapat diubah karena sudah memiliki riwayat transaksi"
        });
      }
    }

    await connection.execute(
      `UPDATE tb_kendaraan
       SET plat_nomor = ?,
           jenis_kendaraan = ?,
           warna = ?
       WHERE id_kendaraan = ?`,
      [
        platBaru,
        jenisBaru,
        warnaBaru,
        id
      ]
    );

    await connection.commit();

    connection.release();
    connection = null;

    await catatLog(
      req.user.id_user,
      `Ubah kendaraan ${platBaru}`
    );

    return res.status(200).json({
      message: "Kendaraan berhasil diperbarui",
      data: {
        id_kendaraan: id,
        plat_nomor: platBaru,
        jenis_kendaraan: jenisBaru,
        warna: warnaBaru,
        id_user: current.id_user
      }
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Plat nomor sudah terdaftar"
      });
    }

    next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// ==========================================
// 5. HAPUS KENDARAAN
// DELETE /api/kendaraan/:id
// ==========================================

async function deleteKendaraan(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID kendaraan tidak valid"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existing] = await connection.execute(
      `SELECT id_kendaraan, plat_nomor
       FROM tb_kendaraan
       WHERE id_kendaraan = ?
       FOR UPDATE`,
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Kendaraan tidak ditemukan"
      });
    }

    // Cek riwayat transaksi kendaraan
    const [transactions] = await connection.execute(
      `SELECT id_parkir
       FROM tb_transaksi
       WHERE id_kendaraan = ?
       LIMIT 1`,
      [id]
    );

    if (transactions.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Kendaraan tidak dapat dihapus karena sudah memiliki riwayat transaksi"
      });
    }

    await connection.execute(
      `DELETE FROM tb_kendaraan
       WHERE id_kendaraan = ?`,
      [id]
    );

    await connection.commit();

    connection.release();
    connection = null;

    await catatLog(
      req.user.id_user,
      `Hapus kendaraan ${existing[0].plat_nomor}`
    );

    return res.status(200).json({
      message: "Kendaraan berhasil dihapus"
    });
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Kendaraan masih digunakan dalam transaksi parkir"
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
  getAllKendaraan,
  getKendaraanById,
  createKendaraan,
  updateKendaraan,
  deleteKendaraan
};
