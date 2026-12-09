import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';
export default function Login() {
    const { user, login, loading } = useAuth();
    const [error, setError] = useState(''), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
    if (loading)
        return <p>Memuat sesi…</p>;
    if (user)
        return <Navigate to={'/' + user.role} replace/>;
    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await login(Object.fromEntries(new FormData(e.currentTarget)));
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setBusy(false);
        }
    }
    return <main className="login">
        <section className="logincard">
            <div className="brandmark">G</div>
            <h1>GateFlow</h1>
            <p className="muted center">Sistem manajemen parkir</p>
            <form onSubmit={submit}>
                <label>Username<input name="username" required autoComplete="username"/></label>
                <label>Password
                    <div className="password">
                        <input name="password" type={show ? 'text' : 'password'} required autoComplete="current-password"/>
                        <button type="button" className="ghost" onClick={() => setShow(!show)}>
                            {show ? 'Tutup' : 'Lihat'}
                        </button>
                    </div></label>
                {error && <div className="notice err">{error}</div>}
                <button className="primary wide" disabled={busy}>{busy ? 'Memuat…' : 'Login'}</button>
            </form>
        </section>
    </main>;
}
