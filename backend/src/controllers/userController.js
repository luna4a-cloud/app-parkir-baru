const bcrypt = require("bcryptjs");
const pool = require("../config/database");
const logActivity = require("../utils/logActivity");

const ROLES = ["admin", "petugas", "owner"];

const PUBLIC_FIELDS =
  `id_user, nama_lengkap, username, role, status_aktif,
  (boleh_hapus_baru = 1 AND NOT EXISTS (SELECT 1 FROM tb_transaksi t WHERE t.id_user = tb_user.id_user)
   AND NOT EXISTS (SELECT 1 FROM tb_kendaraan k WHERE k.id_user = tb_user.id_user)
   AND NOT EXISTS (SELECT 1 FROM tb_log_aktivitas l WHERE l.id_user = tb_user.id_user)) AS bisa_hapus`;

function validId(raw) {
  const value = Number(raw);

  return Number.isSafeInteger(value) &&
    value > 0 &&
    String(value) === String(raw)
    ? value
    : null;
}

function validateUser(data, isUpdate = false) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Body harus berupa objek JSON";
  }

  const allowed = [
    "nama_lengkap",
    "username",
    "password",
    "role",
    "status_aktif"
  ];

  const keys = Object.keys(data);

  if (
    !keys.length ||
    keys.some(k => !allowed.includes(k))
  ) {
    return "Field kosong atau tidak dikenali";
  }

  if (
    !isUpdate &&
    ["nama_lengkap", "username", "password", "role"]
      .some(k => !Object.hasOwn(data, k))
  ) {
    return "nama_lengkap, username, password, dan role wajib diisi";
  }

  if (
    Object.hasOwn(data, "nama_lengkap") &&
    (
      typeof data.nama_lengkap !== "string" ||
      !data.nama_lengkap.trim() ||
      data.nama_lengkap.trim().length > 50
    )
  ) {
    return "nama_lengkap harus 1–50 karakter";
  }

  if (
    Object.hasOwn(data, "username") &&
    (
      typeof data.username !== "string" ||
      !/^[a-zA-Z0-9_.]{3,50}$/.test(data.username)
    )
  ) {
    return "username harus 3–50 karakter (huruf, angka, titik, underscore)";
  }

  if (
    Object.hasOwn(data, "password") &&
    (
      typeof data.password !== "string" ||
      data.password.length < 12 ||
      Buffer.byteLength(data.password, "utf8") > 72
    )
  ) {
    return "password minimal 12 karakter dan maksimal 72 byte";
  }

  if (
    Object.hasOwn(data, "role") &&
    !ROLES.includes(data.role)
  ) {
    return "role harus admin, petugas, atau owner";
  }

  if (
    Object.hasOwn(data, "status_aktif") &&
    typeof data.status_aktif !== "boolean"
  ) {
    return "status_aktif harus true atau false";
  }

  return null;
}

async function recordLog(userId, action) {
  try {
    await logActivity(userId, action);
  } catch (error) {
    console.error(
      "Gagal menulis log aktivitas:",
      error.message
    );
  }
}

function handleError(error, next) {
  if (error.code === "ER_DUP_ENTRY") {
    return {
      status: 409,
      message: "Username sudah digunakan"
    };
  }

  next(error);
  return null;
}

// GET /api/users
async function listUsers(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message:
          "page minimal 1 dan limit antara 1–100"
      });
    }

    const offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
      return res.status(400).json({
        message: "page terlalu besar"
      });
    }

    const [rows] = await pool.query(
      `SELECT ${PUBLIC_FIELDS}
       FROM tb_user
       ORDER BY id_user DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const [[total]] = await pool.query(
      "SELECT COUNT(*) AS total FROM tb_user"
    );

    res.json({
      data: rows.map(user => ({
        ...user,
        status_aktif: !!user.status_aktif,
        bisa_hapus: !!user.bisa_hapus
      })),
      pagination: {
        page,
        limit,
        total: total.total
      }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/users/:id
async function getUser(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID user tidak valid"
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT ${PUBLIC_FIELDS}
       FROM tb_user
       WHERE id_user = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "User tidak ditemukan"
      });
    }

    res.json({
      data: {
        ...rows[0],
        status_aktif: !!rows[0].status_aktif,
        bisa_hapus: !!rows[0].bisa_hapus
      }
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/users
async function createUser(req, res, next) {
  const problem = validateUser(req.body);

  if (problem) {
    return res.status(400).json({
      message: problem
    });
  }

  const {
    nama_lengkap,
    username,
    password,
    role,
    status_aktif = true
  } = req.body;

  try {
    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    const [result] = await pool.execute(
      `INSERT INTO tb_user
       (nama_lengkap, username, password,
        role, status_aktif, boleh_hapus_baru)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [
        nama_lengkap.trim(),
        username,
        passwordHash,
        role,
        Number(status_aktif)
      ]
    );

    await recordLog(
      req.user.id_user,
      `Tambah user #${result.insertId}`
    );

    res.status(201).json({
      message: "User berhasil dibuat",
      data: {
        id_user: result.insertId,
        nama_lengkap: nama_lengkap.trim(),
        username,
        role,
        status_aktif
      }
    });
  } catch (error) {
    const handled = handleError(error, next);

    if (handled) {
      return res.status(handled.status).json({
        message: handled.message
      });
    }
  }
}

// PUT /api/users/:id
async function updateUser(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID user tidak valid"
    });
  }

  const problem = validateUser(req.body, true);

  if (problem) {
    return res.status(400).json({
      message: problem
    });
  }

  try {
    const [existing] = await pool.execute(
      `SELECT ${PUBLIC_FIELDS}
       FROM tb_user WHERE id_user = ?`,
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({
        message: "User tidak ditemukan"
      });
    }

    const current = existing[0];

    if (
      id === req.user.id_user &&
      (
        req.body.status_aktif === false ||
        (
          req.body.role &&
          req.body.role !== "admin"
        )
      )
    ) {
      return res.status(400).json({
        message:
          "Tidak boleh menonaktifkan atau menurunkan role akun sendiri"
      });
    }

    if (
      current.role === "admin" &&
      (
        (
          req.body.role &&
          req.body.role !== "admin"
        ) ||
        req.body.status_aktif === false
      )
    ) {
      const [[row]] = await pool.query(
        `SELECT COUNT(*) AS jumlah
         FROM tb_user
         WHERE role = 'admin'
         AND status_aktif = 1`
      );

      if (
        current.status_aktif &&
        row.jumlah <= 1
      ) {
        return res.status(400).json({
          message:
            "Admin aktif terakhir tidak boleh dinonaktifkan atau diturunkan rolenya"
        });
      }
    }

    const fields = [];
    const values = [];

    for (const key of [
      "nama_lengkap",
      "username",
      "role",
      "status_aktif",
      "password"
    ]) {
      if (!Object.hasOwn(req.body, key)) {
        continue;
      }

      const value =
        key === "password"
          ? await bcrypt.hash(
              req.body.password,
              12
            )
          : key === "nama_lengkap"
          ? req.body[key].trim()
          : key === "status_aktif"
          ? Number(req.body[key])
          : req.body[key];

      fields.push(`${key} = ?`);
      values.push(value);
    }

    if (
      ["password", "role", "status_aktif"]
        .some(key => Object.hasOwn(req.body, key))
    ) {
      fields.push(
        "token_version = token_version + 1"
      );
    }

    values.push(id);

    await pool.execute(
      `UPDATE tb_user
       SET ${fields.join(", ")}
       WHERE id_user = ?`,
      values
    );

    const [rows] = await pool.execute(
      `SELECT ${PUBLIC_FIELDS}
       FROM tb_user WHERE id_user = ?`,
      [id]
    );

    await recordLog(
      req.user.id_user,
      `Ubah user #${id}`
    );

    res.json({
      message: "User berhasil diperbarui",
      data: {
        ...rows[0],
        status_aktif: !!rows[0].status_aktif,
        bisa_hapus: !!rows[0].bisa_hapus
      }
    });
  } catch (error) {
    const handled = handleError(error, next);

    if (handled) {
      return res.status(handled.status).json({
        message: handled.message
      });
    }
  }
}

// DELETE /api/users/:id
async function deleteUser(req, res, next) {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "ID user tidak valid"
    });
  }

  if (id === req.user.id_user) {
    return res.status(400).json({
      message:
        "Tidak boleh menonaktifkan akun sendiri"
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT role, status_aktif
       FROM tb_user WHERE id_user = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "User tidak ditemukan"
      });
    }

    if (
      rows[0].role === "admin" &&
      rows[0].status_aktif
    ) {
      const [[row]] = await pool.query(
        `SELECT COUNT(*) AS jumlah
         FROM tb_user
         WHERE role = 'admin'
         AND status_aktif = 1`
      );

      if (row.jumlah <= 1) {
        return res.status(400).json({
          message:
            "Admin aktif terakhir tidak boleh dinonaktifkan"
        });
      }
    }

    await pool.execute(
      `UPDATE tb_user
       SET status_aktif = 0,
           token_version = token_version + 1
       WHERE id_user = ?`,
      [id]
    );

    await recordLog(
      req.user.id_user,
      `Nonaktifkan user #${id}`
    );

    res.json({
      message:
        "User berhasil dinonaktifkan (soft delete)"
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/users/:id/permanent
async function deletePermanent(req, res, next) {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ message: "ID user tidak valid" });
  if (id === Number(req.user.id_user)) {
    return res.status(403).json({ message: "Tidak boleh menghapus akun sendiri" });
  }
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();
    // Kunci akun admin aktif dan akun target sebelum memeriksa kelayakan.
    const [admins] = await conn.query("SELECT id_user FROM tb_user WHERE role = 'admin' AND status_aktif = 1 FOR UPDATE");
    const [rows] = await conn.execute("SELECT id_user, role, status_aktif, boleh_hapus_baru FROM tb_user WHERE id_user = ? FOR UPDATE", [id]);
    const reject = async (status, message) => {
      await conn.rollback();
      return res.status(status).json({ message });
    };
    if (!rows.length) return await reject(404, "User tidak ditemukan");
    const target = rows[0];
    if (target.role === 'admin' && target.status_aktif && admins.length <= 1) {
      return await reject(409, "Admin aktif terakhir tidak boleh dihapus");
    }
    if (!target.boleh_hapus_baru) return await reject(409, "Akun lama atau sudah pernah login tidak dapat dihapus permanen");
    const [result] = await conn.execute(`DELETE FROM tb_user WHERE id_user = ? AND boleh_hapus_baru = 1
      AND NOT EXISTS (SELECT 1 FROM tb_transaksi WHERE id_user = ?)
      AND NOT EXISTS (SELECT 1 FROM tb_kendaraan WHERE id_user = ?)
      AND NOT EXISTS (SELECT 1 FROM tb_log_aktivitas WHERE id_user = ?)`, [id, id, id, id]);
    if (!result.affectedRows) return await reject(409, "Pengguna memiliki data atau aktivitas terkait");
    await conn.execute("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)", [req.user.id_user, `Hapus permanen user #${id}`]);
    await conn.commit();
    return res.json({ message: "Pengguna berhasil dihapus permanen" });
  } catch (error) {
    if (conn) await conn.rollback();
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({ message: "Pengguna memiliki data terkait dan tidak dapat dihapus" });
    }
    next(error);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  deletePermanent
};
