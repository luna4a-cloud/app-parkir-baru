import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const Auth = createContext(null);
export const useAuth = () => useContext(Auth);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null), [loading, setLoading] = useState(true);
    useEffect(() => {
        const clear = () => setUser(null);
        window.addEventListener('gate-expired', clear);
        if (sessionStorage.getItem('gate_token'))
            api('/auth/me').then(d => setUser(d.user)).catch(() => sessionStorage.removeItem('gate_token')).finally(() => setLoading(false));
        else
            setLoading(false);
        return () => window.removeEventListener('gate-expired', clear);
    }, []);
    async function login(body) {
        const d = await api('/auth/login', 'POST', body);
        sessionStorage.setItem('gate_token', d.token);
        setUser(d.user);
        return d.user;
    }
    async function logout() {
        try {
            await api('/auth/logout', 'POST');
        }
        finally {
            sessionStorage.removeItem('gate_token');
            setUser(null);
        }
    }
    return <Auth.Provider value={{ user, loading, login, logout }}>{children}</Auth.Provider>;
}
