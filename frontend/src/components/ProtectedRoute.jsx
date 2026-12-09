import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ role }) {
    const { user, loading } = useAuth();
    if (loading)
        return <p>Memuat sesi…</p>;
    if (!user)
        return <Navigate to="/" replace/>;
    return user.role === role ? <Outlet /> : <Navigate to={'/' + user.role} replace/>;
}
