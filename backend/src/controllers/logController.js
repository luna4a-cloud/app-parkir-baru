const pool = require('../config/database');
async function listLogs(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const [rows] = await pool.query(
      `SELECT l.id_log, l.aktivitas, l.waktu_aktivitas, u.username
       FROM tb_log_aktivitas l JOIN tb_user u ON l.id_user = u.id_user
       ORDER BY l.id_log DESC LIMIT ${limit}`
    );
    res.json({ data: rows });
  } catch (err) { next(err); }
}
module.exports = { listLogs };
