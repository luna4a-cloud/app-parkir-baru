require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/database');
(async () => {
  const nama = process.env.ADMIN_NAME || 'Administrator';
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12 || password.startsWith('ganti_')) {
    throw new Error('Isi ADMIN_PASSWORD di .env dengan password kuat minimal 12 karakter');
  }
  const [existing] = await pool.execute('SELECT id_user FROM tb_user WHERE username = ?', [username]);
  if (existing.length) {
    console.log('Akun admin sudah ada. Tidak dilakukan perubahan password.');
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  await pool.execute(
    "INSERT INTO tb_user (nama_lengkap, username, password, role, status_aktif) VALUES (?, ?, ?, 'admin', 1)",
    [nama, username, hash]
  );
  console.log(`Admin dibuat: ${username}. Jangan bagikan password.`);
})().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => pool.end());
