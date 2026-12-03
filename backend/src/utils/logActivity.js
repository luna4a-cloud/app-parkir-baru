const pool = require('../config/database');

async function logActivity(userId, activity) {
  await pool.execute(
    'INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (?, ?)',
    [userId, activity]
  );
}

module.exports = logActivity;
