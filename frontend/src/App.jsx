import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import P00 from "./pages/admin/dashboardAdmin.jsx";
import P01 from "./pages/admin/UserPage.jsx";
import P02 from "./pages/admin/TarifPage.jsx";
import P03 from "./pages/admin/AreaPage.jsx";
import P04 from "./pages/Kendaraan.jsx";
import P05 from "./pages/admin/LogPage.jsx";
import P10 from "./pages/petugas/DashboardPetugas.jsx";
import P11 from "./pages/petugas/ParkirMasuk.jsx";
import P12 from "./pages/petugas/ParkirKeluar.jsx";
import P20 from "./pages/owner/Dashboard.Owner.jsx";
import P21 from "./pages/owner/LaporanPage.jsx";
export default function App() {
    return <AuthProvider>
        <Routes>
            <Route path="/" element={<Login />}/>
            <Route element={<ProtectedRoute role="admin"/>}>
                <Route path="/admin" element={<P00 />}/>
                <Route path="/admin/users" element={<P01 />}/>
                <Route path="/admin/tarif" element={<P02 />}/>
                <Route path="/admin/area" element={<P03 />}/>
                <Route path="/admin/kendaraan" element={<P04 />}/>
                <Route path="/admin/log" element={<P05 />}/>
            </Route>
            <Route element={<ProtectedRoute role="petugas"/>}>
                <Route path="/petugas" element={<P10 />}/>
                <Route path="/petugas/masuk" element={<P11 />}/>
                <Route path="/petugas/keluar" element={<P12 />}/>
            </Route>
            <Route element={<ProtectedRoute role="owner"/>}>
                <Route path="/owner" element={<P20 />}/>
                <Route path="/owner/rekap" element={<P21 />}/>
            </Route>
            <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
    </AuthProvider>;
}
