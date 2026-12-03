
const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  getAllArea,
  getAreaById,
  createArea,
  updateArea,
  deleteArea
} = require("../controllers/areaController");

// Semua CRUD Area hanya boleh diakses Admin
router.use(requireAuth, allowRoles("admin"));

// Melihat semua area
router.get("/", getAllArea);

// Melihat detail area
router.get("/:id", getAreaById);

// Menambahkan area
router.post("/", createArea);

// Mengubah area
router.put("/:id", updateArea);

// Menghapus area
router.delete("/:id", deleteArea);

module.exports = router;
