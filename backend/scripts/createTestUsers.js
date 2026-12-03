
require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("../src/config/database");

async function createTestUsers() {
  const users = [
    {
      nama_lengkap: "Petugas Parkir",
      username: "petugas",
      password: process.env.PETUGAS_PASSWORD,
      role: "petugas"
    },
    {
      nama_lengkap: "Pemilik Parkir",
      username: "owner",
      password: process.env.OWNER_PASSWORD,
      role: "owner"
    }
  ];

  try {
    for (const user of users) {
      if (!user.password || user.password.length < 12) {
        throw new Error(
          `Password ${user.username} minimal 12 karakter`
        );
      }

      const [existing] = await pool.execute(
        "SELECT id_user FROM tb_user WHERE username = ?",
        [user.username]
      );

      if (existing.length > 0) {
        console.log(
          `Akun ${user.username} sudah ada, dilewati.`
        );
        continue;
      }

      const hashedPassword = await bcrypt.hash(
        user.password,
        12
      );

      await pool.execute(
        `INSERT INTO tb_user
        (nama_lengkap, username, password, role, status_aktif)
        VALUES (?, ?, ?, ?, 1)`,
        [
          user.nama_lengkap,
          user.username,
          hashedPassword,
          user.role
        ]
      );

      console.log(
        `Akun ${user.username} berhasil dibuat!`
      );
    }
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createTestUsers();
