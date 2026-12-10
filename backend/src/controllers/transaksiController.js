const crypto = require("crypto");
const pool = require("../config/database");
const logActivity = require("../utils/logActivity");

// ==========================================
// KONFIGURASI
// ==========================================

const JENIS_KENDARAAN = ["motor", "mobil"];

const NAMA_AREA = {
  motor: "Area Motor",
  mobil: "Area Mobil"
};

// ==========================================
// FUNGSI PENDUKUNG
// ==========================================

function gagal(status, message) {
  const error = new Error(message);
  error.httpStatus = status;
  throw error;
}

function normalizePlat(plat) {
  return plat.trim().toUpperCase().replace(/\s+/g, "");
}

function formatRupiah(nominal) {
  return Number(nominal).toLocaleString("id-ID");
}

function formatSlot(jenis, nomor) {
  const prefix = jenis === "motor" ? "M" : "A";
  return prefix + String(nomor).padStart(2, "0");
}

function buatNomorKarcis() {
  return "PK-" + crypto.randomBytes(8)
    .toString("hex")
    .toUpperCase();
}

function validasiKendaraan(data) {
  if (typeof data.plat_nomor !== "string") {
    gagal(400, "Plat nomor wajib diisi");
  }

  const plat = normalizePlat(data.plat_nomor);

  if (!/^[A-Z]{1,2}[0-9]{1,4}[A-Z]{0,3}$/.test(plat)) {
    gagal(400, "Format plat nomor tidak valid");
  }

  if (!JENIS_KENDARAAN.includes(data.jenis_kendaraan)) {
    gagal(400, "Jenis kendaraan harus motor atau mobil");
  }

  if (
    typeof data.warna !== "string" ||
    !data.warna.trim() ||
    data.warna.trim().length > 20
  ) {
    gagal(400, "Warna kendaraan tidak valid");
  }
}

function validasiNomorKarcis(nomor) {
  if (
    typeof nomor !== "string" ||
    !/^PK-[A-F0-9]{16}$/.test(nomor)
  ) {
    gagal(400, "Format nomor karcis tidak valid");
  }
}

async function catatLog(idUser, aktivitas) {
  try {
    await logActivity(idUser, aktivitas);
  } catch (error) {
    console.error("Gagal mencatat log:", error.message);
  }
}

function tanganiError(error, res, next) {
  if (error.httpStatus) {
    return res.status(error.httpStatus).json({
      success: false,
      message: error.message
    });
  }

  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "Kendaraan, karcis, atau slot sudah digunakan"
    });
  }

  if (
    error.code === "ER_LOCK_DEADLOCK" ||
    error.code === "ER_LOCK_WAIT_TIMEOUT"
  ) {
    return res.status(409).json({
      success: false,
      message: "Transaksi sedang diproses. Silakan coba kembali."
    });
  }

  next(error);
}

// Database transaction
async function databaseTransaction(action) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const result = await action(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback().catch(() => {});
    throw error;
  } finally {
    connection.release();
  }
}

// Menghitung durasi dan biaya parkir
function hitungBiaya(detik, tarif) {
  if (!Number.isFinite(Number(detik)) || Number(detik) < 0) {
    gagal(400, "Durasi parkir tidak valid");
  }

  const durasiJam = Math.max(
    1,
    Math.ceil(Number(detik) / 3600)
  );

  const biayaTotal = durasiJam * Number(tarif);

  if (
    !Number.isSafeInteger(biayaTotal) ||
    biayaTotal <= 0 ||
    biayaTotal > 9999999999
  ) {
    gagal(400, "Total biaya parkir tidak valid");
  }

  return {
    durasi_jam: durasiJam,
    tarif_per_jam: Number(tarif),
    biaya_total: biayaTotal,
    format_biaya: formatRupiah(biayaTotal)
  };
}

// Mencari data transaksi berdasarkan karcis
async function cariKarcis(db, nomorKarcis, lock = false) {
  const [rows] = await db.execute(
    `SELECT
       t.*,
       k.plat_nomor,
       k.jenis_kendaraan,
       k.warna,
       a.nama_area,
       NOW() AS waktu_sekarang,
       TIMESTAMPDIFF(
         SECOND,
         t.waktu_masuk,
         NOW()
       ) AS durasi_detik
     FROM tb_transaksi t
     JOIN tb_kendaraan k
       ON t.id_kendaraan = k.id_kendaraan
     JOIN tb_area_parkir a
       ON t.id_area = a.id_area
     WHERE t.nomor_karcis = ?
     ${lock ? "FOR UPDATE" : ""}`,
    [nomorKarcis]
  );

  if (rows.length === 0) {
    gagal(404, "Nomor karcis tidak ditemukan");
  }

  return rows[0];
}

// ==========================================
// 1. GET SLOT PARKIR
// ==========================================

async function getSlotParkir(req, res, next) {
  try {
    const jenis = req.query.jenis_kendaraan;

    if (!JENIS_KENDARAAN.includes(jenis)) {
      gagal(400, "Jenis kendaraan harus motor atau mobil");
    }

    const [areas] = await pool.execute(
      `SELECT *
       FROM tb_area_parkir
       WHERE nama_area = ?`,
      [NAMA_AREA[jenis]]
    );

    if (areas.length !== 1) {
      gagal(409, "Area parkir tidak tersedia atau tidak unik");
    }

    const area = areas[0];

    const [rows] = await pool.execute(
      `SELECT nomor_slot
       FROM tb_transaksi
       WHERE id_area = ?
       AND status = 'masuk'`,
      [area.id_area]
    );

    const terisi = new Set(
      rows.map(row => Number(row.nomor_slot))
    );

    const slots = [];

    for (let i = 1; i <= area.kapasitas; i++) {
      slots.push({
        nomor_slot: i,
        kode_slot: formatSlot(jenis, i),
        status: terisi.has(i) ? "terisi" : "kosong"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Data slot berhasil diambil",
      data: {
        id_area: area.id_area,
        nama_area: area.nama_area,
        jenis_kendaraan: jenis,
        kapasitas: area.kapasitas,
        terisi: area.terisi,
        tersedia: area.kapasitas - area.terisi,
        slots
      }
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 2. TRANSAKSI PARKIR MASUK
// ==========================================

async function parkirMasuk(req, res, next) {
  try {
    const body = req.body ?? {};

    validasiKendaraan(body);

    const platNomor = normalizePlat(body.plat_nomor);
    const jenis = body.jenis_kendaraan;
    const warna = body.warna.trim();
    const nomorSlot = body.nomor_slot;
    const idUser = req.user.id_user;

    if (
      !Number.isSafeInteger(nomorSlot) ||
      nomorSlot <= 0
    ) {
      gagal(400, "Nomor slot tidak valid");
    }

    const data = await databaseTransaction(
      async (connection) => {

        // Memeriksa area parkir
        const [areas] = await connection.execute(
          `SELECT *
           FROM tb_area_parkir
           WHERE nama_area = ?
           FOR UPDATE`,
          [NAMA_AREA[jenis]]
        );

        if (areas.length !== 1) {
          gagal(409, "Area parkir tidak tersedia");
        }

        const area = areas[0];

        if (area.terisi >= area.kapasitas) {
          gagal(409, "Tempat parkir penuh");
        }

        if (nomorSlot > area.kapasitas) {
          gagal(400, "Nomor slot melebihi kapasitas");
        }

        // Memeriksa slot
        const [slot] = await connection.execute(
          `SELECT id_parkir
           FROM tb_transaksi
           WHERE id_area = ?
           AND slot_aktif = ?
           LIMIT 1`,
          [area.id_area, nomorSlot]
        );

        if (slot.length > 0) {
          gagal(409, "Slot parkir sudah terisi");
        }

        // Mengambil tarif kendaraan
        const [tarifs] = await connection.execute(
          `SELECT id_tarif, tarif_per_jam
           FROM tb_tarif
           WHERE jenis_kendaraan = ?
           FOR UPDATE`,
          [jenis]
        );

        if (tarifs.length !== 1) {
          gagal(409, "Tarif kendaraan tidak tersedia atau tidak unik");
        }

        const tarif = tarifs[0];

        if (
          !Number.isSafeInteger(Number(tarif.tarif_per_jam)) ||
          Number(tarif.tarif_per_jam) <= 0
        ) {
          gagal(409, "Tarif parkir tidak valid");
        }

        // Memeriksa data kendaraan
        const [kendaraan] = await connection.execute(
          `SELECT *
           FROM tb_kendaraan
           WHERE plat_nomor = ?
           FOR UPDATE`,
          [platNomor]
        );

        let idKendaraan;

        if (kendaraan.length > 0) {
          const current = kendaraan[0];

          if (current.jenis_kendaraan !== jenis) {
            gagal(409, "Jenis kendaraan tidak sesuai data");
          }

          if (
            String(current.warna).toLowerCase() !==
            warna.toLowerCase()
          ) {
            gagal(409, "Warna kendaraan tidak sesuai data");
          }

          idKendaraan = current.id_kendaraan;

          const [aktif] = await connection.execute(
            `SELECT id_parkir
             FROM tb_transaksi
             WHERE kendaraan_aktif = ?
             LIMIT 1`,
            [idKendaraan]
          );

          if (aktif.length > 0) {
            gagal(409, "Kendaraan masih berada di area parkir");
          }

        } else {

          // Menyimpan kendaraan baru
          const [result] = await connection.execute(
            `INSERT INTO tb_kendaraan
             (plat_nomor, jenis_kendaraan, warna, id_user)
             VALUES (?, ?, ?, ?)`,
            [platNomor, jenis, warna, idUser]
          );

          idKendaraan = result.insertId;
        }

        // Membuat nomor karcis
        const nomorKarcis = buatNomorKarcis();

        // Menyimpan transaksi
        const [result] = await connection.execute(
          `INSERT INTO tb_transaksi
           (
             id_kendaraan,
             waktu_masuk,
             id_tarif,
             status,
             id_user,
             id_area,
             nomor_karcis,
             nomor_slot,
             tarif_saat_masuk
           )
           VALUES (?, NOW(), ?, 'masuk', ?, ?, ?, ?, ?)`,
          [
            idKendaraan,
            tarif.id_tarif,
            idUser,
            area.id_area,
            nomorKarcis,
            nomorSlot,
            tarif.tarif_per_jam
          ]
        );

        // Menambah jumlah tempat parkir terisi
        await connection.execute(
          `UPDATE tb_area_parkir
           SET terisi = terisi + 1
           WHERE id_area = ?`,
          [area.id_area]
        );

        const [[transaksi]] = await connection.execute(
          `SELECT waktu_masuk
           FROM tb_transaksi
           WHERE id_parkir = ?`,
          [result.insertId]
        );

        return {
          id_parkir: result.insertId,
          nomor_karcis: nomorKarcis,
          plat_nomor: platNomor,
          jenis_kendaraan: jenis,
          warna,
          nama_area: area.nama_area,
          nomor_slot: nomorSlot,
          kode_slot: formatSlot(jenis, nomorSlot),
          waktu_masuk: transaksi.waktu_masuk,
          tarif_per_jam: Number(tarif.tarif_per_jam),
          status: "masuk"
        };
      }
    );

    await catatLog(
      idUser,
      `Parkir masuk ${data.nomor_karcis}`
    );

    return res.status(201).json({
      success: true,
      message: "Transaksi parkir masuk berhasil",
      palang_masuk_diizinkan: true,
      data
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 3. MENCARI NOMOR KARCIS
// ==========================================

async function getKarcis(req, res, next) {
  try {
    const nomorKarcis = req.params.nomor;

    validasiNomorKarcis(nomorKarcis);

    const data = await cariKarcis(pool, nomorKarcis);

    if (data.status !== "masuk") {
      gagal(409, "Karcis sudah digunakan");
    }

    return res.status(200).json({
      success: true,
      message: "Karcis valid",
      data: {
        id_parkir: data.id_parkir,
        nomor_karcis: data.nomor_karcis,
        plat_nomor: data.plat_nomor,
        jenis_kendaraan: data.jenis_kendaraan,
        warna: data.warna,
        nama_area: data.nama_area,
        kode_slot: formatSlot(
          data.jenis_kendaraan,
          data.nomor_slot
        ),
        waktu_masuk: data.waktu_masuk,
        status: data.status,
        status_pembayaran: data.waktu_bayar
          ? "lunas"
          : "belum_lunas"
      }
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 4. MENGHITUNG BIAYA PARKIR
// ==========================================

async function hitungBiayaParkir(req, res, next) {
  try {
    const nomorKarcis = req.params.nomor;

    validasiNomorKarcis(nomorKarcis);

    const data = await cariKarcis(pool, nomorKarcis);

    if (data.status !== "masuk") {
      gagal(409, "Karcis sudah digunakan");
    }

    const biaya = data.waktu_bayar
      ? {
          durasi_jam: data.durasi_jam,
          tarif_per_jam: Number(data.tarif_saat_masuk),
          biaya_total: Number(data.biaya_total),
          format_biaya: formatRupiah(data.biaya_total)
        }
      : hitungBiaya(
          data.durasi_detik,
          data.tarif_saat_masuk
        );

    return res.status(200).json({
      success: true,
      message: "Biaya parkir berhasil dihitung",
      data: {
        nomor_karcis: nomorKarcis,
        plat_nomor: data.plat_nomor,
        jenis_kendaraan: data.jenis_kendaraan,
        waktu_masuk: data.waktu_masuk,
        status_pembayaran: data.waktu_bayar
          ? "lunas"
          : "belum_lunas",
        ...biaya
      }
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 5. VALIDASI PEMBAYARAN
// ==========================================

async function prosesPembayaran(req, res, next) {
  try {
    const {
      nomor_karcis,
      nominal_bayar
    } = req.body ?? {};

    validasiNomorKarcis(nomor_karcis);

    // Validasi format nominal pembayaran
    if (
      typeof nominal_bayar !== "string" ||
      !/^[1-9]\d{0,2}(\.\d{3})*$/.test(nominal_bayar)
    ) {
      gagal(
        400,
        "Pembayaran gagal! Format nominal pembayaran tidak valid."
      );
    }

    const result = await databaseTransaction(
      async (connection) => {

        const data = await cariKarcis(
          connection,
          nomor_karcis,
          true
        );

        if (data.status !== "masuk") {
          gagal(409, "Karcis sudah digunakan");
        }

        if (data.waktu_bayar !== null) {
          gagal(409, "Transaksi sudah dibayar");
        }

        const biaya = hitungBiaya(
          data.durasi_detik,
          data.tarif_saat_masuk
        );

        // Nominal harus sama persis dengan total biaya
        if (nominal_bayar !== biaya.format_biaya) {
          gagal(
            400,
            `Pembayaran gagal! Nominal harus sesuai: ${biaya.format_biaya}`
          );
        }

        const uangBayar = Number(
          nominal_bayar.replace(/\./g, "")
        );

        // Pembayaran berhasil
        await connection.execute(
          `UPDATE tb_transaksi
           SET durasi_jam = ?,
               biaya_total = ?,
               uang_bayar = ?,
               waktu_bayar = ?
           WHERE id_parkir = ?`,
          [
            biaya.durasi_jam,
            biaya.biaya_total,
            uangBayar,
            data.waktu_sekarang,
            data.id_parkir
          ]
        );

        return {
          id_parkir: data.id_parkir,
          nomor_karcis,
          ...biaya,
          uang_bayar: uangBayar,
          status_pembayaran: "lunas",
          waktu_bayar: data.waktu_sekarang
        };
      }
    );

    await catatLog(
      req.user.id_user,
      `Pembayaran ${nomor_karcis}`
    );

    return res.status(200).json({
      success: true,
      message: "Pembayaran berhasil",
      struk_tersedia: true,
      palang_keluar_diizinkan: true,
      data: result
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 6. TRANSAKSI PARKIR KELUAR
// ==========================================

async function parkirKeluar(req, res, next) {
  try {
    const { nomor_karcis } = req.body ?? {};

    validasiNomorKarcis(nomor_karcis);

    const result = await databaseTransaction(
      async (connection) => {

        const awal = await cariKarcis(
          connection,
          nomor_karcis
        );

        const [areas] = await connection.execute(
          `SELECT *
           FROM tb_area_parkir
           WHERE id_area = ?
           FOR UPDATE`,
          [awal.id_area]
        );

        const data = await cariKarcis(
          connection,
          nomor_karcis,
          true
        );

        if (data.status !== "masuk") {
          gagal(409, "Karcis sudah digunakan");
        }

        if (data.waktu_bayar === null) {
          gagal(
            400,
            "Kendaraan tidak boleh keluar karena pembayaran belum berhasil"
          );
        }

        if (
          areas.length === 0 ||
          areas[0].terisi <= 0
        ) {
          gagal(409, "Jumlah kendaraan di area tidak konsisten");
        }

        // Memperbarui status transaksi
        await connection.execute(
          `UPDATE tb_transaksi
           SET waktu_keluar = NOW(),
               status = 'keluar'
           WHERE id_parkir = ?`,
          [data.id_parkir]
        );

        // Mengosongkan tempat parkir
        await connection.execute(
          `UPDATE tb_area_parkir
           SET terisi = terisi - 1
           WHERE id_area = ?
           AND terisi > 0`,
          [data.id_area]
        );

        return {
          id_parkir: data.id_parkir,
          nomor_karcis,
          kode_slot: formatSlot(
            data.jenis_kendaraan,
            data.nomor_slot
          ),
          status: "keluar",
          status_slot: "kosong",
          status_pembayaran: "lunas"
        };
      }
    );

    await catatLog(
      req.user.id_user,
      `Parkir keluar ${nomor_karcis}`
    );

    return res.status(200).json({
      success: true,
      message: "Transaksi parkir keluar berhasil",
      data: result
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// 7. CETAK STRUK PARKIR
// ==========================================

async function getStruk(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      gagal(400, "ID transaksi tidak valid");
    }

    const [rows] = await pool.execute(
      `SELECT
         t.id_parkir,
         t.nomor_karcis,
         t.nomor_slot,
         t.waktu_masuk,
         t.waktu_keluar,
         t.waktu_bayar,
         t.tarif_saat_masuk,
         t.durasi_jam,
         t.biaya_total,
         t.uang_bayar,
         t.status,
         k.plat_nomor,
         k.jenis_kendaraan,
         k.warna,
         a.nama_area,
         u.nama_lengkap AS petugas_masuk
       FROM tb_transaksi t
       JOIN tb_kendaraan k
         ON t.id_kendaraan = k.id_kendaraan
       JOIN tb_area_parkir a
         ON t.id_area = a.id_area
       JOIN tb_user u
         ON t.id_user = u.id_user
       WHERE t.id_parkir = ?`,
      [id]
    );

    if (rows.length === 0) {
      gagal(404, "Transaksi tidak ditemukan");
    }

    const data = rows[0];

    if (data.waktu_bayar === null) {
      gagal(
        400,
        "Struk belum tersedia karena pembayaran belum berhasil"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Struk parkir berhasil diambil",
      data: {
        ...data,
        kode_slot: formatSlot(
          data.jenis_kendaraan,
          data.nomor_slot
        ),
        format_biaya: formatRupiah(data.biaya_total),
        status_pembayaran: "lunas"
      }
    });

  } catch (error) {
    return tanganiError(error, res, next);
  }
}

// ==========================================
// EXPORT CONTROLLER
// ==========================================

async function getKendaraanAktif(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = 10;
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) {
      return res.status(400).json({ message: "Halaman tidak valid" });
    }
    const search = String(req.query.search || "").trim().toUpperCase().slice(0, 50);
    const filter = " WHERE t.status = 'masuk' AND (LOCATE(?, t.nomor_karcis) > 0 OR LOCATE(?, k.plat_nomor) > 0)";
    const join = " FROM tb_transaksi t JOIN tb_kendaraan k ON k.id_kendaraan = t.id_kendaraan";
    const args = [search, search.replace(/\s/g, "")];
    const [[count]] = await pool.execute("SELECT COUNT(*) AS total" + join + filter, args);
    const [rows] = await pool.execute(
      "SELECT t.id_parkir, t.nomor_karcis, k.plat_nomor, k.jenis_kendaraan, t.waktu_masuk" + join + filter +
      " ORDER BY t.waktu_masuk DESC, t.id_parkir DESC LIMIT 10 OFFSET " + ((page - 1) * limit), args
    );
    return res.json({ data: rows, pagination: { total: Number(count.total), total_halaman: Math.ceil(Number(count.total) / limit) } });
  } catch (error) {
    return tanganiError(error, res, next);
  }
}

module.exports = {
  getKendaraanAktif,
  getSlotParkir,
  parkirMasuk,
  getKarcis,
  hitungBiayaParkir,
  prosesPembayaran,
  parkirKeluar,
  getStruk
};