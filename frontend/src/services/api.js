export async function api(path, method = 'GET', body) {
    const token = sessionStorage.getItem('gate_token');
    let r;
    try {
        r = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:3000/api') + path, { 
            method, 
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, 
            ...(body ? { body: JSON.stringify(body) } : {}) 
        });
    }
    catch {
        throw Error('Backend tidak dapat dihubungi. Pastikan server aktif.');
    }
    let d;
    try {
        d = await r.json();
    }
    catch {
        throw Error(`Respons backend tidak valid (HTTP ${r.status}).`);
    }
    if (!r.ok) {
        if (r.status === 401 && path != '/auth/login') {
            sessionStorage.removeItem('gate_token');
            window.dispatchEvent(new Event('gate-expired'));
        }
        throw Error(d.message || 'Permintaan gagal');
    }
    return d;
}
