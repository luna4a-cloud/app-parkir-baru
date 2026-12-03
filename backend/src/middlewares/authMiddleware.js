const jwt = require('jsonwebtoken');
const pool = require('../config/database');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token Bearer diperlukan' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const [rows] = await pool.execute(
      'SELECT id_user, nama_lengkap, username, role, status_aktif, token_version FROM tb_user WHERE id_user = ?',
      [payload.sub]
    );
    const user = rows[0];
    if (!user || !user.status_aktif || user.token_version !== payload.ver) {
      return res.status(401).json({ message: 'Sesi tidak berlaku; silakan login lagi' });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
    }
    next(err);
  }
}

module.exports = requireAuth;
