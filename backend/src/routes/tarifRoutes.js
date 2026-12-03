
const router = require("express").Router();

const requireAuth = require(
  "../middlewares/authMiddleware"
);

const allowRoles = require(
  "../middlewares/roleMiddleware"
);

const {
  getAllTarif,
  getTarifById,
  createTarif,
  updateTarif,
  deleteTarif
} = require("../controllers/tarifController");

router.use(requireAuth, allowRoles("admin"));

router.get("/", getAllTarif);
router.get("/:id", getTarifById);
router.post("/", createTarif);
router.put("/:id", updateTarif);
router.delete("/:id", deleteTarif);

module.exports = router;
