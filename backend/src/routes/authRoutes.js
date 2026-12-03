const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { login, logout, me } = require('../controllers/authController');
const requireAuth = require('../middlewares/authMiddleware');

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
router.post('/login', loginLimiter, login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);
module.exports = router;
