const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  deletePermanent
} = require("../controllers/userController");

// Semua endpoint hanya untuk Admin
router.use(requireAuth, allowRoles("admin"));

// Melihat seluruh user
router.get("/", listUsers);

// Melihat detail user
router.get("/:id", getUser);

// Menambahkan user baru
router.post("/", createUser);

// Memperbarui user
router.put("/:id", updateUser);

// Menonaktifkan user
router.delete("/:id/permanent", deletePermanent);
router.delete("/:id", deleteUser);

module.exports = router;
