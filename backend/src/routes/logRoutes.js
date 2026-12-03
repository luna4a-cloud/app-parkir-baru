const router = require('express').Router();
const { listLogs } = require('../controllers/logController');
const requireAuth = require('../middlewares/authMiddleware');
const allowRoles = require('../middlewares/roleMiddleware');
router.get('/', requireAuth, allowRoles('admin'), listLogs);
module.exports = router;
