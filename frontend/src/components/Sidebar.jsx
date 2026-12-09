import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";
export const menus = { 
    "admin": [["Dashboard", ""], ["Pengguna", "users"], ["Tarif", "tarif"], ["Area parkir", "area"], ["Kendaraan", "kendaraan"], ["Log aktivitas", "log"]], 
    "petugas": [["Dashboard", ""], ["Parkir masuk", "masuk"], ["Parkir keluar", "keluar"]], 
    "owner": [["Dashboard", ""], ["Laporan", "rekap"]] 
};
export default function Sidebar() {
    const { user } = useAuth();
    return <aside>
        <div className="brand"><span className="brandmark">G</span> GateFlow</div>
        <p className="sidecaption">MANAJEMEN PARKIR</p>
        <nav>
            {menus[user.role].map(([name, path]) => <NavLink key={name} end to={"/" + user.role + (path ? "/" + path : "")}>{name}</NavLink>)}
        </nav>
        <div className="sidefoot">GateFlow / {user.role}</div>
    </aside>;
}
