
const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  getRekap,
  getDaftarTransaksi,
  getDetailTransaksi
} = require("../controllers/laporanController");

// Semua laporan hanya dapat diakses Owner
router.use(
  requireAuth,
  allowRoles("owner")
);

// Rekap jumlah transaksi dan pendapatan
router.get("/rekap", getRekap);

// Daftar transaksi berdasarkan periode
router.get("/transaksi", getDaftarTransaksi);

// Detail transaksi tertentu
router.get("/transaksi/:id", getDetailTransaksi);

module.exports = router;
