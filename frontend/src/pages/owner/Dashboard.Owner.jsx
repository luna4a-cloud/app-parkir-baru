
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { api } from "../../services/api";
import "./DashboardOwner.css";

export default function DashboardOwner() {
    const navigate = useNavigate();

    const [rekap, setRekap] = useState(null);
    const [transaksi, setTransaksi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const rupiah = (nominal) => {
        return "Rp " + Number(nominal || 0).toLocaleString("id-ID");
    };

    useEffect(() => {
        async function loadDashboard() {
            try {
                const [hasilRekap, hasilTransaksi] = await Promise.all([
                    api("/laporan/rekap"),
                    api("/laporan/transaksi?page=1&limit=5")
                ]);

                setRekap(hasilRekap.data);
                setTransaksi(hasilTransaksi.data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const totalPendapatan = Number(rekap?.total_pendapatan || 0);
    const pendapatanMotor = Number(rekap?.pendapatan_motor || 0);
    const pendapatanMobil = Number(rekap?.pendapatan_mobil || 0);

    const totalMotor = Number(rekap?.total_motor || 0);
    const totalMobil = Number(rekap?.total_mobil || 0);
    const totalKendaraan = totalMotor + totalMobil;

    const persenMotor = totalKendaraan
        ? (totalMotor / totalKendaraan) * 100
        : 0;

    const persenMobil = totalKendaraan
        ? (totalMobil / totalKendaraan) * 100
        : 0;

    const persenPendapatanMotor = totalPendapatan
        ? (pendapatanMotor / totalPendapatan) * 100
        : 0;

    const persenPendapatanMobil = totalPendapatan
        ? (pendapatanMobil / totalPendapatan) * 100
        : 0;

    const statistik = [
        {
            judul: "Total Pendapatan",
            nilai: rupiah(totalPendapatan),
            keterangan: "Akumulasi pendapatan parkir"
        },
        {
            judul: "Total Transaksi",
            nilai: rekap?.total_transaksi || 0,
            keterangan: "Transaksi yang telah selesai"
        },
        {
            judul: "Kendaraan Motor",
            nilai: totalMotor,
            keterangan: "Total transaksi motor"
        },
        {
            judul: "Kendaraan Mobil",
            nilai: totalMobil,
            keterangan: "Total transaksi mobil"
        }
    ];

    return (
        <DashboardLayout title="Dashboard">
            <div className="owner-dashboard">

                {/* Sambutan Owner */}
                <div className="owner-welcome">
                    <div>
                        <span>GATEFLOW MANAGEMENT</span>
                        <h2>Selamat Datang, Owner!</h2>
                        <p>
                            Pantau pendapatan dan aktivitas parkir
                            dalam satu dashboard.
                        </p>
                    </div>

                    <button
                        className="owner-report-button"
                        onClick={() => navigate("/owner/rekap")}
                    >
                        Lihat Laporan →
                    </button>
                </div>

                {loading && <p>Memuat data dashboard...</p>}

                {error && (
                    <div className="owner-error">{error}</div>
                )}

                {!loading && !error && (
                    <>
                        {/* Statistik Utama */}
                        <div className="owner-stat-grid">
                            {statistik.map((item) => (
                                <div
                                    className="owner-stat-card"
                                    key={item.judul}
                                >
                                    <p>{item.judul}</p>
                                    <h2>{item.nilai}</h2>
                                    <small>{item.keterangan}</small>
                                </div>
                            ))}
                        </div>

                        {/* Grafik Dashboard */}
                        <div className="owner-chart-grid">

                            {/* Grafik Pendapatan */}
                            <div className="owner-panel">
                                <h2>Distribusi Pendapatan</h2>
                                <p className="owner-description">
                                    Pendapatan berdasarkan jenis kendaraan
                                </p>

                                <div className="owner-income">
                                    <div className="owner-income-label">
                                        <span>Motor</span>
                                        <strong>
                                            {rupiah(pendapatanMotor)}
                                        </strong>
                                    </div>

                                    <div className="owner-progress">
                                        <div
                                            className="owner-progress-motor"
                                            style={{
                                                width: `${persenPendapatanMotor}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="owner-income">
                                    <div className="owner-income-label">
                                        <span>Mobil</span>
                                        <strong>
                                            {rupiah(pendapatanMobil)}
                                        </strong>
                                    </div>

                                    <div className="owner-progress">
                                        <div
                                            className="owner-progress-mobil"
                                            style={{
                                                width: `${persenPendapatanMobil}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="owner-income-total">
                                    <span>Total Pendapatan</span>
                                    <strong>{rupiah(totalPendapatan)}</strong>
                                </div>
                            </div>

                            {/* Diagram Kendaraan */}
                            <div className="owner-panel">
                                <h2>Komposisi Kendaraan</h2>
                                <p className="owner-description">
                                    Perbandingan jumlah motor dan mobil
                                </p>

                                <div
                                    className="owner-donut"
                                    style={{
                                        background: totalKendaraan
                                            ? `conic-gradient(
                                                #507252 0% ${persenMotor}%,
                                                #b8cbb5 ${persenMotor}% 100%
                                            )`
                                            : "#eaf0e8"
                                    }}
                                >
                                    <div className="owner-donut-center">
                                        <strong>{totalKendaraan}</strong>
                                        <span>Kendaraan</span>
                                    </div>
                                </div>

                                <div className="owner-legend">
                                    <div>
                                        <span className="owner-dot motor" />
                                        Motor ({persenMotor.toFixed(0)}%)
                                    </div>

                                    <div>
                                        <span className="owner-dot mobil" />
                                        Mobil ({persenMobil.toFixed(0)}%)
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Transaksi Terbaru */}
                        <div className="owner-panel">
                            <div className="owner-section-header">
                                <div>
                                    <h2>Transaksi Terbaru</h2>
                                    <p className="owner-description">
                                        Lima transaksi parkir terakhir
                                    </p>
                                </div>

                                <button
                                    className="secondary"
                                    onClick={() => navigate("/owner/rekap")}
                                >
                                    Lihat Semua
                                </button>
                            </div>

                            <div className="owner-table-wrapper">
                                <table className="owner-table">
                                    <thead>
                                        <tr>
                                            <th>Nomor Karcis</th>
                                            <th>Plat Nomor</th>
                                            <th>Jenis Kendaraan</th>
                                            <th>Waktu Keluar</th>
                                            <th>Biaya Parkir</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {transaksi.length === 0 ? (
                                            <tr>
                                                <td colSpan={6}>
                                                    Belum ada transaksi.
                                                </td>
                                            </tr>
                                        ) : (
                                            transaksi.map((item) => (
                                                <tr key={item.id_parkir || item.nomor_karcis}>
                                                    <td>{item.nomor_karcis}</td>
                                                    <td>{item.plat_nomor}</td>
                                                    <td>{item.jenis_kendaraan}</td>
                                                    <td>{item.waktu_keluar}</td>
                                                    <td>
                                                        {rupiah(item.biaya_total)}
                                                    </td>
                                                    <td>
                                                        <span className="owner-status">
                                                            Selesai
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
