const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  getKendaraanAktif,
  getSlotParkir,
  parkirMasuk,
  getKarcis,
  hitungBiayaParkir,
  prosesPembayaran,
  parkirKeluar,
  getStruk
} = require("../controllers/transaksiController");

// Hak akses khusus Petugas
router.use(requireAuth, allowRoles("petugas"));

// Melihat slot parkir
router.get("/slot", getSlotParkir);
router.get("/aktif", getKendaraanAktif);

// Transaksi parkir masuk
router.post("/masuk", parkirMasuk);

// Mencari nomor karcis
router.get("/karcis/:nomor", getKarcis);

// Menghitung biaya parkir
router.get(
  "/karcis/:nomor/biaya",
  hitungBiayaParkir
);

// Validasi pembayaran
router.post("/pembayaran", prosesPembayaran);

// Transaksi parkir keluar
router.post("/keluar", parkirKeluar);

// Mengambil data struk parkir
router.get("/:id/struk", getStruk);

module.exports = router;