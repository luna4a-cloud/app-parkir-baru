const router = require("express").Router();
const requireAuth = require("../middlewares/authMiddleware");
const allowRoles = require("../middlewares/roleMiddleware");
const { getAllKendaraan, getKendaraanById, updateKendaraan } = require("../controllers/kendaraanController");

router.use(requireAuth, allowRoles("admin"));
router.get("/", getAllKendaraan);
router.get("/:id", getKendaraanById);
router.put("/:id", updateKendaraan);
router.post("/", (req, res) => res.status(405).json({ message: "Kendaraan didaftarkan melalui transaksi parkir masuk" }));
router.delete("/:id", (req, res) => res.status(405).json({ message: "Penghapusan kendaraan tidak diizinkan" }));
module.exports = router;