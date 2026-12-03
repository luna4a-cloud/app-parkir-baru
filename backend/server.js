require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('ganti_')) {
  throw new Error('Set JWT_SECRET acak dengan panjang minimal 32 karakter di .env');
}
const app = require('./src/app');
const pool = require('./src/config/database');
const port = Number(process.env.PORT || 3000);
(async () => {
  await pool.query('SELECT 1');
  app.listen(port, () => console.log(`Backend parkir berjalan: http://localhost:${port}/api/health`));
})().catch(err => { console.error('Gagal terhubung ke MySQL:', err.message); process.exit(1); });
