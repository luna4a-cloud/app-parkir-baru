import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { printParking } from '../services/printService';
import DashboardLayout from '../layouts/DashboardLayout';
import { menus as routes } from '../components/Sidebar';
const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = k => k.replaceAll('_', ' ').replace(/^./, x => x.toUpperCase());
const money = v => 'Rp ' + Number(v).toLocaleString('id-ID');
const fmt = (k, v) => v == null ? '—' : typeof v === 'boolean' ? (v ? 'Aktif' : 'Nonaktif') : /^(biaya_total|tarif_per_jam|total_pendapatan|pendapatan_motor|pendapatan_mobil|uang_bayar)$/.test(k) ? money(v) : typeof v === 'object' ? JSON.stringify(v) : String(v);
function notice(el, msg, ok = false) {
    if (el) {
        el.textContent = msg;
        el.className = 'notice ' + (ok ? 'ok' : 'err');
    }
}
function bind(id, fn) {
    const form = document.getElementById(id);
    form.onsubmit = async (e) => {
        e.preventDefault();
        const b = e.submitter;
        if (b)
            b.disabled = true;
        try {
            await fn(new FormData(form));
        }
        catch (err) {
            notice(form.querySelector('.notice') || document.querySelector('#msg'), err.message);
        }
        finally {
            if (b)
                b.disabled = false;
        }
    };
}
export default function FeaturePage({ name }) {
    const { user } = useAuth(), ref = useRef(null), navigate = useNavigate();
    useEffect(() => {
        const c = ref.current;
        const menus = Object.fromEntries(Object.entries(routes).map(([k, v]) => [k, v.map(x => x[0])]));
        const open = n => {
            const path = routes[user.role].find(x => x[0] === n)?.[1];
            navigate('/' + user.role + (path ? '/' + path : ''));
        };
        const configs = { 
            'Pengguna': ['/users', 'id_user', [['nama_lengkap'], ['username'], ['password', 'password'], ['role', ['admin', 'petugas', 'owner']], ['status_aktif', 'bool']], ['nama_lengkap', 'username', 'role', 'status_aktif']], 
            Tarif: ['/tarif', 'id_tarif', [['jenis_kendaraan', ['motor', 'mobil']], ['tarif_per_jam', 'number']], ['jenis_kendaraan', 'tarif_per_jam']], 
            'Area parkir': ['/area-parkir', 'id_area', [['nama_area'], ['kapasitas', 'number']], ['nama_area', 'kapasitas', 'terisi', 'tersedia']], 
            Kendaraan: ['/kendaraan', 'id_kendaraan', [['plat_nomor'], ['jenis_kendaraan', ['motor', 'mobil']], ['warna']], ['plat_nomor', 'jenis_kendaraan', 'warna']] 
        };
        function table(rows, cols, actions = false) {
            return `<div class="tablewrap"><table><thead><tr>${cols.map(k => `<th>${esc(label(k))}</th>`).join('')}${actions ? '<th>Aksi</th>' : ''}</tr></thead><tbody>${rows.map((r, i) => `<tr>${cols.map(k => `<td>${esc(fmt(k, r[k]))}</td>`).join('')}${actions ? `<td><button class="secondary" data-edit="${i}">Edit</button> ${name === 'Pengguna' ? (Number(r.id_user) === Number(user.id_user) ? '' : `<button class="${r.status_aktif ? 'danger' : 'secondary'}" data-toggle="${i}">${r.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}</button> ${r.bisa_hapus ? `<button class="danger" data-permanent="${i}">Hapus</button>` : ''}`) : `<button class="danger" data-del="${i}">Hapus</button>`}</td>` : ''}</tr>`).join('') || `<tr><td colspan="${cols.length + 1}" class="muted">Belum ada data.</td></tr>`}</tbody></table></div>`;
        }
        function details(d) {
            return `<dl>${Object.entries(d || {}).filter(([k, v]) => typeof v !== 'object' || v === null).map(([k, v]) => `<div><dt>${esc(label(k))}</dt><dd>${esc(fmt(k, v))}</dd></div>`).join('')}</dl>`;
        }
        function field([k, t], r = {}) {
            const v = r[k] ?? '';
            return `<label>${esc(label(k))}${Array.isArray(t) ? `<select name="${k}">${t.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select>` : t === 'bool' ? `<select name="${k}"><option value="true" ${v !== false ? 'selected' : ''}>Aktif</option><option value="false" ${v === false ? 'selected' : ''}>Nonaktif</option></select>` : `<input name="${k}" type="${t || 'text'}" value="${t === 'password' ? '' : esc(v)}" ${t === 'password' && r.id_user ? 'placeholder="Kosongkan jika tidak diubah"' : 'required'} ${t === 'password' ? 'minlength="12"' : ''} ${t === 'number' ? 'min="1" step="1"' : ''}>`}</label>`;
        }
        async function master(c, n, page = 1) {
            const [path, id, fields, cols] = configs[n];
            const d = await api(path + '?page=' + page + '&limit=10');
            if (!c.isConnected)
                return;
            const rows = d.data;
            c.innerHTML = `<article><div class="sectionhead"><div><h2>Data ${esc(n.toLowerCase())}</h2><p class="muted">Kelola data master parkir.</p></div><button id="add" class="primary">+ Tambah data</button></div>${table(rows, cols, true)}<div class="pager"><button id="prev" class="secondary" ${page <= 1 ? 'disabled' : ''}>Sebelumnya</button><span>Halaman ${page}</span><button id="next" class="secondary" ${!d.pagination || page * d.pagination.limit >= d.pagination.total ? 'disabled' : ''}>Berikutnya</button></div></article><dialog id="editor"></dialog>`;
            const edit = async (r) => {
                if (r) {
                    try {
                        r = (await api(path + '/' + r[id])).data;
                    }
                    catch (e) {
                        notice(document.querySelector('#msg'), e.message);
                        return;
                    }
                }
                let dlg = c.querySelector('dialog');
                dlg.innerHTML = `<form id="editform"><h2>${r ? 'Edit' : 'Tambah'} ${esc(n)}</h2>${fields.map(f => field(f, r || {})).join('')}<div class="notice"></div><div class="actions"><button type="button" class="secondary" id="cancel">Batal</button><button class="primary">Simpan</button></div></form>`;
                dlg.showModal();
                dlg.querySelector('#cancel').onclick = () => dlg.close();
                bind('editform', async (f) => {
                    let body = Object.fromEntries(f);
                    for (const [k, t] of fields) {
                        if (t === 'number')
                            body[k] = Number(body[k]);
                        if (t === 'bool')
                            body[k] = body[k] === 'true';
                        if (t === 'password' && !body[k])
                            delete body[k];
                    }
                    if (r) {
                        for (const k of Object.keys(body)) {
                            if (k !== 'password' && String(body[k]) === String(r[k]))
                                delete body[k];
                        }
                        if (!Object.keys(body).length) {
                            dlg.close();
                            return;
                        }
                    }
                    await api(path + (r ? '/' + r[id] : ''), r ? 'PUT' : 'POST', body);
                    dlg.close();
                    await master(c, n, page);
                    notice(document.querySelector('#msg'), 'Data berhasil disimpan', true);
                });
            };
            c.querySelector('#add').onclick = () => edit();
            c.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => edit(rows[b.dataset.edit]));
            c.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
                const r = rows[b.dataset.toggle];
                if (!confirm(r.status_aktif ? 'Nonaktifkan pengguna ini?' : 'Aktifkan pengguna ini?')) return;
                b.disabled = true;
                try {
                    const result = await api(path + '/' + r[id], r.status_aktif ? 'DELETE' : 'PUT', r.status_aktif ? undefined : {status_aktif: true});
                    await master(c, n, page);
                    notice(document.querySelector('#msg'), result.message, true);
                } catch (e) { notice(document.querySelector('#msg'), e.message); }
                finally { b.disabled = false; }
            });
            c.querySelectorAll('[data-permanent]').forEach(b => b.onclick = async () => {
                const r = rows[b.dataset.permanent];
                if (!confirm('Hapus permanen akun ' + r.username + '? Data tidak dapat dikembalikan.')) return;
                b.disabled = true;
                try {
                    const result = await api(path + '/' + r[id] + '/permanent', 'DELETE');
                    await master(c, n, rows.length === 1 && page > 1 ? page - 1 : page);
                    notice(document.querySelector('#msg'), result.message, true);
                } catch (e) { notice(document.querySelector('#msg'), e.message); }
                finally { b.disabled = false; }
            });
            c.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
                if (!confirm(n === 'Pengguna' ? 'Nonaktifkan pengguna ini?' : 'Hapus data ini?'))
                    return;
                try {
                    await api(path + '/' + rows[b.dataset.del][id], 'DELETE');
                    await master(c, n, page);
                    notice(document.querySelector('#msg'), 'Data berhasil diperbarui', true);
                }
                catch (e) {
                    notice(document.querySelector('#msg'), e.message);
                }
            });
            c.querySelector('#prev').onclick = () => master(c, n, page - 1).catch(e => notice(document.querySelector('#msg'), e.message));
            c.querySelector('#next').onclick = () => master(c, n, page + 1).catch(e => notice(document.querySelector('#msg'), e.message));
        }
        // Halaman khusus kendaraan admin; master data lain tetap memakai master().
        async function kendaraan(c) {
            c.innerHTML = `<article><div class="sectionhead"><div><h2>Data kendaraan</h2><p class="muted">Pantau kendaraan dan riwayat parkir.</p></div></div>
                <form id="vehicle-filter"><label>Plat nomor<input name="q" maxlength="30" placeholder="Cari plat nomor"></label>
                <label>Jenis<select name="jenis"><option value="">Semua jenis</option><option value="motor">Motor</option><option value="mobil">Mobil</option></select></label>
                <label>Status<select name="status"><option value="">Semua status</option><option value="masuk">Sedang parkir</option><option value="keluar">Di luar area parkir</option><option value="belum">Belum pernah parkir</option></select></label>
                <div class="actions"><button class="primary">Cari</button><button type="reset" class="secondary">Reset</button></div><div class="notice"></div></form>
                <div id="vehicle-results"></div></article><dialog id="vehicle-dialog"></dialog>`;
            const form = c.querySelector('#vehicle-filter'), out = c.querySelector('#vehicle-results'), dlg = c.querySelector('#vehicle-dialog');
            let filters = '', request = 0;
            const status = r => r.sedang_parkir ? 'Sedang parkir' : r.jumlah_transaksi ? 'Di luar area parkir' : 'Belum pernah parkir';
            const feedback = (message, ok = false) => notice(form.querySelector('.notice'), message, ok);
            async function load(page = 1) {
                const current = ++request;
                out.textContent = 'Memuat data kendaraan...';
                let d;
                try { d = await api('/kendaraan?page=' + page + '&limit=10' + filters); }
                catch (e) { if (current === request) out.textContent = 'Gagal memuat data.'; throw e; }
                if (!out.isConnected || current !== request) return;
                const rows = d.data;
                out.innerHTML = `<div class="tablewrap"><table><thead><tr><th>Plat nomor</th><th>Jenis</th><th>Warna</th><th>Status</th><th>Transaksi</th><th>Aksi</th></tr></thead><tbody>${rows.map((r,i) => `<tr><td>${esc(r.plat_nomor)}</td><td>${esc(r.jenis_kendaraan)}</td><td>${esc(r.warna)}</td><td>${esc(status(r))}</td><td>${esc(r.jumlah_transaksi)}</td><td><button class="secondary" data-vehicle-edit="${i}" ${r.sedang_parkir ? 'disabled title="Kendaraan sedang parkir"' : ''}>Edit</button> <button class="secondary" data-vehicle-detail="${i}">Detail</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Belum ada data kendaraan.</td></tr>'}</tbody></table></div>
                    <div class="pager"><button id="vehicle-prev" class="secondary" ${page <= 1 ? 'disabled' : ''}>Sebelumnya</button><span>Halaman ${page} · ${esc(d.pagination.total)} kendaraan</span><button id="vehicle-next" class="secondary" ${page * d.pagination.limit >= d.pagination.total ? 'disabled' : ''}>Berikutnya</button></div>`;
                async function show(index, editing) {
                    const r = (await api('/kendaraan/' + rows[index].id_kendaraan)).data;
                    if (!dlg.isConnected || dlg.open) return;
                    if (!editing) {
                        dlg.innerHTML = `<h2>Detail kendaraan</h2>${details({plat_nomor:r.plat_nomor, jenis_kendaraan:r.jenis_kendaraan, warna:r.warna, status:status(r), jumlah_transaksi:r.jumlah_transaksi})}<div class="actions"><button class="secondary" id="vehicle-close">Tutup</button></div>`;
                        dlg.querySelector('#vehicle-close').onclick = () => dlg.close();
                    } else {
                        if (r.sedang_parkir) throw Error('Kendaraan sedang parkir dan tidak dapat diedit.');
                        const fields = r.jumlah_transaksi ? [['warna']] : configs.Kendaraan[2];
                        dlg.innerHTML = `<form id="vehicle-edit-form"><h2>Edit kendaraan</h2><p class="muted">${r.jumlah_transaksi ? 'Plat nomor dan jenis kendaraan tidak dapat diubah karena memiliki riwayat transaksi.' : 'Perbarui identitas kendaraan.'}</p>${fields.map(f => field(f,r)).join('')}<div class="notice"></div><div class="actions"><button type="button" class="secondary" id="vehicle-close">Batal</button><button class="primary">Simpan</button></div></form>`;
                        dlg.querySelector('#vehicle-close').onclick = () => dlg.close();
                        bind('vehicle-edit-form', async f => {
                            const body = Object.fromEntries(f);
                            for (const k of Object.keys(body)) if (String(body[k]) === String(r[k])) delete body[k];
                            if (!Object.keys(body).length) { dlg.close(); return; }
                            await api('/kendaraan/' + r.id_kendaraan, 'PUT', body);
                            dlg.close();
                            feedback('Data kendaraan berhasil diperbarui.', true);
                            try { await load(page); } catch(e) { feedback('Data tersimpan, tetapi tabel gagal dimuat: ' + e.message); }
                        });
                    }
                    dlg.showModal();
                }
                out.querySelectorAll('[data-vehicle-edit]').forEach(b => b.onclick = () => show(Number(b.dataset.vehicleEdit), true).catch(e => feedback(e.message)));
                out.querySelectorAll('[data-vehicle-detail]').forEach(b => b.onclick = () => show(Number(b.dataset.vehicleDetail), false).catch(e => feedback(e.message)));
                out.querySelector('#vehicle-prev').onclick = () => load(page-1).catch(e => feedback(e.message));
                out.querySelector('#vehicle-next').onclick = () => load(page+1).catch(e => feedback(e.message));
            }
            bind('vehicle-filter', async f => {
                filters = '&' + new URLSearchParams([...f].filter(([,v]) => v)).toString();
                feedback('');
                await load();
            });
            form.onreset = () => { filters = ''; feedback(''); load().catch(e => feedback(e.message)); };
            await load();
        }
        async function slots(c, kind) {
            const d = (await api('/transaksi/slot?jenis_kendaraan=' + kind)).data;
            return d;
        }
        function cards(items) {
            return `<div class="cards">${items.map(([k, v]) => `<article class="stat"><span>${esc(k)}</span><strong>${esc(v)}</strong></article>`).join('')}</div>`;
        }
        async function render(c, n) {
            if (n === 'Kendaraan')
                return kendaraan(c);
            if (configs[n])
                return master(c, n);
            if (n === 'Log aktivitas') {
                const d = await api('/log-aktivitas?limit=100');
                c.innerHTML = `<article><h2>Riwayat aktivitas</h2>${table(d.data, ['username', 'aktivitas', 'waktu_aktivitas'])}</article>`;
                return;
            }
            if (user.role === 'owner')
                return report(c);
            if (n === 'Parkir masuk')
                return entry(c);
            if (n === 'Parkir keluar')
                return exit(c);
            c.innerHTML = `<div class="welcome"><span>GATEFLOW • ${esc(user.role.toUpperCase())}</span><h2>Selamat datang, ${esc(user.nama_lengkap)}</h2><p>Kelola operasional parkir dengan mudah dalam satu tempat.</p></div><div id="stats"></div><article><h2>Akses cepat</h2><div class="quick">${menus[user.role].slice(1).map(x => `<button class="secondary" data-quick="${x}">${x} →</button>`).join('')}</div></article>`;
            c.querySelectorAll('[data-quick]').forEach(b => b.onclick = () => open(b.dataset.quick));
            if (user.role === 'admin') {
                const [u, a, k, t] = await Promise.all(['/users', '/area-parkir', '/kendaraan', '/tarif'].map(x => api(x)));
                c.querySelector('#stats').innerHTML = cards([['Pengguna', u.pagination.total], ['Area parkir', a.pagination.total], ['Kendaraan', k.pagination.total], ['Jenis tarif', t.data.length]]);
            }
            else {
                const ds = await Promise.all(['motor', 'mobil'].map(x => slots(c, x)));
                c.querySelector('#stats').innerHTML = cards(ds.flatMap(d => [[d.jenis_kendaraan + ' tersedia', d.tersedia], [d.jenis_kendaraan + ' terisi', d.terisi]]));
            }
        }
        function printBox(rows, query = '', page = 1) {
            const params = new URLSearchParams(query);
            const mulai = params.get('tanggal_mulai');
            const selesai = params.get('tanggal_selesai');
            const periode = mulai && selesai
                ? `${mulai} s.d. ${selesai}` : 'Seluruh periode';
            const total = rows.reduce((sum, row) => sum + Number(row.biaya_total || 0), 0);
            const motor = rows.filter(row => row.jenis_kendaraan === 'motor').length;
            const mobil = rows.filter(row => row.jenis_kendaraan === 'mobil').length;
            const tanggal = new Date().toLocaleString('id-ID');
            const isi = rows.map((row, i) => `
                <tr>
                    <td>${i + 1}</td>
                    <td>${esc(row.nomor_karcis)}</td>
                    <td><strong>${esc(row.plat_nomor)}</strong></td>
                    <td class="jenis">${esc(row.jenis_kendaraan)}</td>
                    <td>${esc(row.waktu_keluar)}</td>
                    <td class="money">${esc(money(row.biaya_total))}</td>
                </tr>
            `).join('');
            const popup = window.open('', '_blank', 'width=1200,height=850,scrollbars=yes');
            if (!popup) {
                alert('Izinkan pop-up browser untuk mencetak laporan.');
                return;
            }
            popup.document.open();
            popup.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Laporan Parkir - GateFlow</title>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 24px; background: #e8ede5; color: #365440; font: 13px/1.5 Arial, sans-serif; }
        main { max-width: 1120px; margin: auto; padding: 28px; background: white; border-radius: 12px; }
        header { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 3px solid #507252; padding-bottom: 12px; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .logo { background: #507252; color: white; border-radius: 10px; padding: 8px 16px; font-size: 28px; font-weight: bold; }
        h1, h2, p { margin: 0; }
        .meta { text-align: right; font-size: 11px; }
        .heading { text-align: center; margin: 18px 0; }
        .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
        .card { background: #f3f5f0; border: 1px solid #dce4d9; border-top: 3px solid #507252; padding: 12px; border-radius: 6px; }
        .card strong { display: block; font-size: 19px; overflow-wrap: anywhere; }
        .table-title { background: #507252; color: white; padding: 9px; font-weight: bold; }
        .table-wrap { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th, td { padding: 8px; border: 1px solid #dce4d9; text-align: left; overflow-wrap: anywhere; }
        th, tfoot { background: #eaf0e8; font-weight: bold; }
        tbody tr:nth-child(even) { background: #f7f9f6; }
        .money { text-align: right; white-space: nowrap; }
        .jenis { text-transform: capitalize; }
        .note { margin-top: 12px; padding: 8px; background: #f3f5f0; border-left: 3px solid #507252; font-size: 11px; }
        .signature { width: 190px; margin: 16px 0 0 auto; text-align: center; }
        .signature strong { display: block; margin-top: 42px; border-top: 1px solid #365440; }
        footer { margin-top: 14px; border-top: 1px solid #dce4d9; padding-top: 8px; font-size: 10px; }
        .actions { text-align: center; margin: 18px; }
        button { padding: 12px 20px; border: 0; border-radius: 6px; background: #507252; color: white; cursor: pointer; margin: 4px; }
        @media screen and (max-width: 700px) { .summary { grid-template-columns: repeat(2, 1fr); } header { flex-wrap: wrap; } main { padding: 16px; } }
        @page { size: A4 landscape; margin: 12mm; }
        @media print {
            body { padding: 0; background: white; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            main { max-width: none; padding: 0; border-radius: 0; }
            .actions { display: none; }
            .table-wrap { overflow: visible; }
            thead { display: table-header-group; }
            tfoot { display: table-row-group; }
            tr, .signature, .card { break-inside: avoid; }
        }
    </style>
</head>
<body>
    <main>
        <header>
            <div class="brand"><div class="logo">G</div><div><h1>GateFlow</h1><p>PARKING MANAGEMENT SYSTEM</p></div></div>
            <div class="meta"><strong>LAPORAN OWNER</strong><p>Dicetak: ${esc(tanggal)}</p></div>
        </header>
        <section class="heading"><h2>LAPORAN TRANSAKSI PARKIR</h2><p>Periode: ${esc(periode)} | Halaman ${esc(page)}</p></section>
        <section class="summary">
            <div class="card">Pendapatan halaman<strong>${esc(money(total))}</strong></div>
            <div class="card">Transaksi halaman<strong>${rows.length}</strong></div>
            <div class="card">Motor<strong>${motor}</strong></div>
            <div class="card">Mobil<strong>${mobil}</strong></div>
        </section>
        <div class="table-title">RINCIAN TRANSAKSI PARKIR</div>
        <div class="table-wrap"><table>
            <thead><tr><th>No.</th><th>Nomor karcis</th><th>Plat nomor</th><th>Jenis kendaraan</th><th>Waktu keluar</th><th class="money">Biaya parkir</th></tr></thead>
            <tbody>${isi || '<tr><td colspan="6">Belum ada transaksi.</td></tr>'}</tbody>
            <tfoot><tr><td colspan="5" class="money">TOTAL PENDAPATAN HALAMAN</td><td class="money">${esc(money(total))}</td></tr></tfoot>
        </table></div>
        <p class="note">Laporan ini hanya memuat transaksi selesai pada halaman yang dipilih, bukan seluruh data dalam database.</p>
        <section class="signature">Mengetahui,<br>Pemilik Parkir<strong>Owner GateFlow</strong></section>
        <footer>GateFlow &bull; Dokumen laporan transaksi parkir</footer>
    </main>
    <div class="actions"><button onclick="window.print()">Cetak Laporan</button><button onclick="window.close()">Tutup</button></div>
</body>
</html>`);
            popup.document.close();
            popup.focus();
        }
        async function entry(c) {
            c.innerHTML = `<div class="split"><article><h2>Registrasi kendaraan masuk</h2><form id="entry">${field(['plat_nomor'])}${field(['jenis_kendaraan', ['motor', 'mobil']])}${field(['warna'])}<label>Nomor slot<select name="nomor_slot" required></select></label><div class="notice"></div><button class="primary wide">Buat karcis</button></form></article><article><h2>Ketersediaan slot</h2><div id="slotgrid"></div><p class="muted small">Hijau: kosong · Abu-abu: terisi</p></article></div><article id="ticket" hidden></article>`;
            const form = c.querySelector('form'), sel = form.elements.nomor_slot;
            async function refresh() {
                sel.innerHTML = '';
                sel.disabled = true;
                form.querySelector('button[type="submit"],button.primary').disabled = true;
                const kind = form.elements.jenis_kendaraan.value;
                const d = await slots(c, kind);
                if (kind !== form.elements.jenis_kendaraan.value)
                    return;
                sel.disabled = false;
                form.querySelector('button.primary').disabled = !d.slots.some(s => s.status === 'kosong');
                sel.innerHTML = d.slots.filter(s => s.status === 'kosong').map(s => `<option value="${s.nomor_slot}">${esc(s.kode_slot)}</option>`).join('');
                c.querySelector('#slotgrid').innerHTML = `<p>${d.tersedia} dari ${d.kapasitas} slot tersedia</p><div class="slots">${d.slots.map(s => `<button type="button" class="slot ${s.status === 'kosong' ? 'free' : ''}" data-slot="${s.nomor_slot}" ${s.status === 'kosong' ? '' : 'disabled'}>${esc(s.kode_slot)}</button>`).join('')}</div>`;
                c.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => {
                    sel.value = b.dataset.slot;
                });
            }
            form.elements.jenis_kendaraan.onchange = () => refresh().catch(e => notice(form.querySelector('.notice'), e.message));
            bind('entry', async (f) => {
                const b = Object.fromEntries(f);
                b.nomor_slot = Number(b.nomor_slot);
                if (!Number.isInteger(b.nomor_slot) || b.nomor_slot < 1)
                    throw Error('Pilih slot kosong terlebih dahulu.');
                const d = await api('/transaksi/masuk', 'POST', b);
                const t = c.querySelector('#ticket');
                t.hidden = false;
                t.innerHTML = `<h2>Karcis parkir</h2><div id="paper">${details(d.data)}</div><button class="primary" id="print">Cetak karcis</button>`;
                t.querySelector('#print').onclick = () => {
                    try {
                        printParking(d.data, 'masuk');
                    } catch (error) {
                        notice(form.querySelector('.notice'), error.message);
                    }
                };
                notice(form.querySelector('.notice'), d.message, true);
                form.elements.plat_nomor.value = '';
                form.elements.warna.value = '';
                await refresh();
            });
            await refresh();
        }
        async function exit(c) {
            c.innerHTML = `<article><h2>Cari karcis kendaraan</h2><form id="search" class="inline"><label>Nomor karcis<input name="nomor" required></label><button class="primary">Cari karcis</button></form></article><div id="result"></div><article><div class="sectionhead"><h2>Daftar kendaraan aktif</h2><button id="active-refresh" class="secondary">Muat ulang</button></div><form id="active-filter" class="inline"><label>Cari kendaraan<input name="search" placeholder="Plat nomor atau nomor karcis"></label><button class="primary">Cari</button></form><div id="active-list"></div></article>`;
            let activeSearch = '', activePage = 1, activeRequest = 0;
            async function loadActive(page = 1) {
                const request = ++activeRequest;
                const target = c.querySelector('#active-list');
                if (!target) return;
                target.textContent = 'Memuat kendaraan...';
                try {
                    const d = await api('/transaksi/aktif?' + new URLSearchParams({page, search: activeSearch}));
                    if (request !== activeRequest || !target.isConnected) return;
                    if (page > 1 && !d.data.length) return loadActive(page - 1);
                    activePage = page;
                    target.innerHTML = `<p class="muted">${esc(d.pagination.total)} kendaraan aktif</p><div class="tablewrap"><table><thead><tr><th>Nomor karcis</th><th>Plat nomor</th><th>Jenis kendaraan</th><th>Waktu masuk</th><th>Aksi</th></tr></thead><tbody>${d.data.map((v,i) => `<tr><td>${esc(v.nomor_karcis)}</td><td>${esc(v.plat_nomor)}</td><td>${esc(v.jenis_kendaraan)}</td><td>${esc(v.waktu_masuk)}</td><td><button class="secondary" data-pick="${i}">Pilih</button></td></tr>`).join('') || '<tr><td colspan="5">Tidak ada kendaraan aktif.</td></tr>'}</tbody></table></div><div class="pager"><button id="active-prev" ${page <= 1 ? 'disabled' : ''}>Sebelumnya</button> Halaman ${page} <button id="active-next" ${page >= d.pagination.total_halaman ? 'disabled' : ''}>Berikutnya</button></div>`;
                    target.querySelectorAll('[data-pick]').forEach(button => button.onclick = () => {
                        const form = c.querySelector('#search');
                        const submit = form.querySelector('button');
                        if (submit.disabled) return;
                        form.elements.nomor.value = d.data[Number(button.dataset.pick)].nomor_karcis;
                        form.requestSubmit(submit);
                        form.scrollIntoView({behavior: 'smooth', block: 'start'});
                    });
                    target.querySelector('#active-prev').onclick = () => loadActive(page - 1);
                    target.querySelector('#active-next').onclick = () => loadActive(page + 1);
                } catch (e) { if (request === activeRequest && target.isConnected) target.textContent = e.message; }
            }
            bind('active-filter', async f => { activeSearch = f.get('search').trim(); await loadActive(); });
            c.querySelector('#active-refresh').onclick = () => loadActive(activePage);
            bind('search', async (f) => {
                const nomor = f.get('nomor').trim(), path = '/transaksi/karcis/' + encodeURIComponent(nomor), out = c.querySelector('#result');
                out.innerHTML = '';
                const k = (await api(path)).data, b = (await api(path + '/biaya')).data;
                out.innerHTML = `<div class="split"><article><h2>Detail karcis</h2>${details(k)}</article><article><h2>Tagihan parkir</h2>${details(b)}<form id="pay" ${b.status_pembayaran === 'lunas' ? 'hidden' : ''}><label>Nominal pembayaran<input name="nominal" placeholder="Contoh: ${esc(b.format_biaya)}" inputmode="numeric" required></label><div class="notice"></div><button class="primary">Validasi pembayaran</button></form><div id="paid"></div></article></div>`;
                const paid = async () => {
                    const p = out.querySelector('#paid');
                    p.innerHTML = `<p class="notice ok">Pembayaran lunas</p><button id="receipt" class="secondary">Cetak struk</button> <button id="leave" class="primary">Konfirmasi keluar</button><div id="receiptdata"></div>`;
                    p.querySelector('#receipt').onclick = async () => {
                        const popup = window.open('', '_blank', 'width=480,height=780,scrollbars=yes');
                        if (!popup) {
                            notice(document.querySelector('#msg'), 'Izinkan pop-up untuk mencetak.');
                            return;
                        }
                        try {
                            popup.document.body.textContent = 'Memuat struk...';
                            const d = await api('/transaksi/' + k.id_parkir + '/struk');
                            p.querySelector('#receiptdata').innerHTML = details(d.data);
                            printParking(d.data, 'keluar', popup);
                        }
                        catch (e) {
                            popup.close();
                            notice(document.querySelector('#msg'), e.message);
                        }
                    };
                    p.querySelector('#leave').onclick = async (e) => {
                        e.target.disabled = true;
                        try {
                            const d = await api('/transaksi/keluar', 'POST', { nomor_karcis: nomor });
                            notice(document.querySelector('#msg'), d.message, true);
                            e.target.textContent = 'Kendaraan keluar';
                            p.querySelector('.notice').textContent = 'Transaksi selesai · slot kembali kosong';
                            await loadActive(activePage);
                        }
                        catch (err) {
                            e.target.disabled = false;
                            notice(document.querySelector('#msg'), err.message);
                        }
                    };
                };
                bind('pay', async (f) => {
                    const nominal = f.get('nominal');
                    if (nominal !== b.format_biaya)
                        throw Error('Nominal harus sesuai tagihan: ' + b.format_biaya);
                    await api('/transaksi/pembayaran', 'POST', { nomor_karcis: nomor, nominal_bayar: nominal });
                    out.querySelector('#pay').hidden = true;
                    await paid();
                });
                if (b.status_pembayaran === 'lunas')
                    await paid();
            });
            await loadActive();
        }
        async function report(c) {
            const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
            c.innerHTML = `<article><h2>Periode laporan</h2><form id="filter" class="inline"><label>Tanggal mulai<input type="date" name="tanggal_mulai" max="${today()}"></label><label>Tanggal selesai<input type="date" name="tanggal_selesai" max="${today()}"></label><button class="primary">Tampilkan</button></form></article><div id="report"></div>`;
            const dateForm = c.querySelector('#filter');
            dateForm.addEventListener('focusin', () => { for (const input of dateForm.querySelectorAll('input[type=date]')) input.max = today(); });
            let q = '';
            async function load(page = 1) {
                const [r, t] = await Promise.all([api('/laporan/rekap?' + q), api('/laporan/transaksi?' + q + '&page=' + page + '&limit=10')]);
                const d = r.data, out = c.querySelector('#report');
                out.innerHTML = cards([['Total pendapatan', money(d.total_pendapatan)], ['Total transaksi', d.total_transaksi], ['Motor', d.total_motor], ['Mobil', d.total_mobil]]) + cards([['Pendapatan motor', money(d.pendapatan_motor)], ['Pendapatan mobil', money(d.pendapatan_mobil)]]) + `<article><div class="sectionhead"><h2>Transaksi selesai</h2><button id="export" class="secondary">Cetak laporan halaman ini</button></div><div id="reporttable">${table(t.data, ['nomor_karcis', 'plat_nomor', 'jenis_kendaraan', 'waktu_keluar', 'biaya_total'])}</div><div class="quick">${t.data.map((x, i) => `<button class="secondary" data-detail="${i}">Detail ${esc(x.nomor_karcis)}</button>`).join('')}</div><div class="pager"><button id="prev" ${page === 1 ? 'disabled' : ''}>Sebelumnya</button> Halaman ${page} <button id="next" ${page >= t.pagination.total_halaman ? 'disabled' : ''}>Berikutnya</button></div><div id="detail"></div></article>`;
                out.querySelector('#export').onclick = () => printBox(t.data, q, page);
                out.querySelectorAll('[data-detail]').forEach(b => b.onclick = async () => {
                    try {
                        const x = await api('/laporan/transaksi/' + t.data[b.dataset.detail].id_parkir);
                        out.querySelector('#detail').innerHTML = details(x.data);
                    }
                    catch (e) {
                        notice(document.querySelector('#msg'), e.message);
                    }
                });
                for (const [id, p] of [['prev', page - 1], ['next', page + 1]])
                    out.querySelector('#' + id).onclick = () => load(p).catch(e => notice(document.querySelector('#msg'), e.message));
            }
            bind('filter', async (f) => {
                if ([f.get('tanggal_mulai'), f.get('tanggal_selesai')].some(v => v && v > today())) throw Error('Tanggal laporan tidak boleh melebihi hari ini.');
                if (Boolean(f.get('tanggal_mulai')) !== Boolean(f.get('tanggal_selesai')))
                    throw Error('Isi kedua tanggal atau kosongkan keduanya.');
                if (f.get('tanggal_mulai') && f.get('tanggal_mulai') > f.get('tanggal_selesai'))
                    throw Error('Tanggal mulai tidak boleh melebihi tanggal selesai.');
                q = new URLSearchParams([...f].filter(([k, v]) => v)).toString();
                await load();
            });
            await load();
        }
        Promise.resolve(render(c, name)).catch(e => {
            if (c.isConnected)
                notice(document.querySelector('#msg'), e.message);
        });
        return () => {
            c.replaceChildren();
        };
    }, [name, user, navigate]);
    return <DashboardLayout title={name}><div id="msg"/><section ref={ref}/></DashboardLayout>;
}
