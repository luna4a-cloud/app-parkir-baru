
const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  getAllKendaraan,
  getKendaraanById,
  createKendaraan,
  updateKendaraan,
  deleteKendaraan
} = require("../controllers/kendaraanController");

// CRUD Kendaraan hanya untuk Admin
router.use(requireAuth, allowRoles("admin"));

// Melihat semua kendaraan
router.get("/", getAllKendaraan);

// Melihat detail kendaraan
router.get("/:id", getKendaraanById);

// Menambahkan kendaraan
router.post("/", createKendaraan);

// Mengubah kendaraan
router.put("/:id", updateKendaraan);

// Menghapus kendaraan
router.delete("/:id", deleteKendaraan);

module.exports = router;
