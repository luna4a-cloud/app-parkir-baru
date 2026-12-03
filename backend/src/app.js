
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const logRoutes = require("./routes/logRoutes");
const userRoutes = require("./routes/userRoutes");
const tarifRoutes = require("./routes/tarifRoutes");
const areaRoutes = require("./routes/areaRoutes");
const kendaraanRoutes = require("./routes/kendaraanRoutes");
const transaksiRoutes = require("./routes/transaksiRoutes");
const laporanRoutes = require("./routes/laporanRoutes");

const app = express();

app.disable("x-powered-by");

app.use(cors());

app.use(express.json({
  limit: "50kb"
}));

// Mengecek server
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend parkir aktif"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/log-aktivitas", logRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tarif", tarifRoutes);
app.use("/api/area-parkir", areaRoutes);
app.use("/api/kendaraan", kendaraanRoutes);
app.use("/api/transaksi", transaksiRoutes);
app.use("/api/laporan", laporanRoutes);


// Endpoint tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    message: "Endpoint tidak ditemukan"
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "Terjadi kesalahan pada server"
  });
});

module.exports = app;


