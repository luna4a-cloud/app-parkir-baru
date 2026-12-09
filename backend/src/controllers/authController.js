const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const logActivity = require('../utils/logActivity');

async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username dan password wajib diisi' });
    }
    const [rows] = await pool.execute(
      'SELECT id_user, nama_lengkap, username, password, role, status_aktif, token_version FROM tb_user WHERE username = ?',
      [username.trim()]
    );
    const user = rows[0];
    const valid = user ? await bcrypt.compare(password, user.password) : false;
    if (!valid || !user.status_aktif) {
      return res.status(401).json({ message: 'Username atau password salah, atau akun nonaktif' });
    }
    // UPDATE atomik: login dan penghapusan akun tidak dapat sama-sama berhasil.
    const [marked] = await pool.execute(
      'UPDATE tb_user SET boleh_hapus_baru = 0 WHERE id_user = ? AND status_aktif = 1 AND token_version = ? AND password = ?',
      [user.id_user, user.token_version, user.password]
    );
    if (!marked.affectedRows) return res.status(401).json({ message: 'Akun berubah, silakan login kembali' });
    const token = jwt.sign(
      { sub: String(user.id_user), ver: user.token_version },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h', algorithm: 'HS256' }
    );
    await logActivity(user.id_user, 'Login');
    res.json({ message: 'Login berhasil', token, user: {
      id_user: user.id_user,
      nama_lengkap: user.nama_lengkap,
      username: user.username,
      role: user.role
    }});
  } catch (err) { next(err); }
}

async function me(req, res) {
  const { id_user, nama_lengkap, username, role, status_aktif } = req.user;
  res.json({ user: { id_user, nama_lengkap, username, role, status_aktif: !!status_aktif } });
}

async function logout(req, res, next) {
  try {
    await pool.execute('UPDATE tb_user SET token_version = token_version + 1 WHERE id_user = ?', [req.user.id_user]);
    await logActivity(req.user.id_user, 'Logout');
    res.json({ message: 'Logout berhasil; token sebelumnya tidak berlaku' });
  } catch (err) { next(err); }
}
module.exports = { login, me, logout };
