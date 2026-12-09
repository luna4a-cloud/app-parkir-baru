import { useAuth } from '../context/AuthContext';
import './Navbar.css';
export default function Navbar({ title }) {
    const { user, logout } = useAuth();
    return <header>
        <div><span className="muted small">GateFlow / {user.role}</span><h1>{title}</h1></div>
        <div className="profile">
            <span className="avatar">{user.nama_lengkap?.[0]}</span>
            <div><b>{user.nama_lengkap}</b><small>{user.role}</small></div>
            <button className="secondary" onClick={() => logout().catch(() => {
    })}>Keluar</button>
        </div>
    </header>;
}
