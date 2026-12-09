function escapeHtml(value) {
    const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '-').replace(/[&<>"']/g, char => chars[char]);
}

function rupiah(value) {
    return value == null || !Number.isFinite(Number(value))
        ? '-' : 'Rp ' + Number(value).toLocaleString('id-ID');
}

function tanggal(value) {
    if (!value) return '-';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString('id-ID');
}

function row(label, value) {
    return `<div class="row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
}

const styles = `
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; background: #e8ede5; font: 13px/1.5 Arial, sans-serif; color: #365440; }
    main { max-width: 360px; margin: auto; background: white; padding: 22px; border-top: 6px solid #507252; border-radius: 10px; box-shadow: 0 4px 20px #0001; }
    header, footer, .vehicle, .highlight { text-align: center; }
    .logo { display: grid; place-items: center; width: 44px; height: 44px; margin: auto; border-radius: 10px; background: #507252; color: white; font-size: 26px; font-weight: bold; }
    h1 { margin: 8px 0 0; font-size: 28px; }
    h2 { margin: 5px 0; font-size: 25px; overflow-wrap: anywhere; }
    p { margin: 5px 0; }
    small, .row span { color: #657568; }
    .heading, .highlight { background: #f3f5f0; border-radius: 7px; padding: 12px; margin: 15px 0; }
    .heading { font-weight: bold; letter-spacing: 1px; }
    .vehicle { padding: 10px 0; }
    .vehicle p { text-transform: uppercase; }
    .row { display: flex; justify-content: space-between; gap: 12px; margin: 9px 0; font-size: 12px; }
    .row span { flex: 0 0 37%; }
    .row strong { text-align: right; min-width: 0; overflow-wrap: anywhere; }
    hr { border: 0; border-top: 1px dashed #a9b9a7; margin: 17px 0; }
    .status { display: inline-block; background: #507252; color: white; border-radius: 20px; padding: 4px 16px; font-weight: bold; }
    footer { font-size: 11px; }
    button { display: block; width: 100%; max-width: 360px; margin: 16px auto; padding: 12px; background: #507252; color: white; border: 0; border-radius: 8px; cursor: pointer; font-weight: bold; }
    @page { margin: 4mm; }
    @media print {
        body { padding: 0; background: white; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        main { max-width: 72mm; padding: 3mm; box-shadow: none; border-radius: 0; }
        button { display: none; }
    }
`;

export function printParking(data, type = 'masuk', popup = null) {
    const masuk = type === 'masuk';
    const title = masuk ? 'KARCIS PARKIR MASUK' : 'STRUK PEMBAYARAN';
    const win = popup || window.open('', '_blank', 'width=480,height=780,scrollbars=yes');
    if (!win || win.closed) throw new Error('Izinkan pop-up browser untuk mencetak.');

    const info = [
        row('Nomor karcis', data.nomor_karcis),
        row('Area parkir', data.nama_area),
        row('Waktu masuk', tanggal(data.waktu_masuk)),
        row('Tarif per jam', rupiah(data.tarif_saat_masuk ?? data.tarif_per_jam))
    ];

    if (!masuk) {
        info.push(row('Slot parkir', data.kode_slot ?? data.nomor_slot));
        info.push(row('Waktu bayar', tanggal(data.waktu_bayar)));
        if (data.waktu_keluar) info.push(row('Waktu keluar', tanggal(data.waktu_keluar)));
        info.push(row('Durasi parkir', data.durasi_jam == null ? '-' : `${data.durasi_jam} jam`));
        info.push(row('Nominal dibayar', rupiah(data.uang_bayar)));
        info.push(row('Petugas masuk', data.petugas_masuk));
    }

    const highlight = masuk ? `
        <div class="highlight"><small>LOKASI SLOT PARKIR</small>
            <h2>${escapeHtml(data.kode_slot ?? data.nomor_slot)}</h2></div>` : `
        <div class="highlight"><small>TOTAL PEMBAYARAN</small>
            <h2>${escapeHtml(rupiah(data.biaya_total))}</h2>
            <span class="status">${escapeHtml(String(data.status_pembayaran ?? '-').toUpperCase())}</span></div>`;

    win.document.open();
    win.document.write(`<!DOCTYPE html>
        <html lang="id"><head><meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>GateFlow - ${title}</title><style>${styles}</style></head>
        <body><main>
            <header><div class="logo">G</div><h1>GateFlow</h1>
                <small>PARKING MANAGEMENT SYSTEM</small><div class="heading">${title}</div></header>
            <section class="vehicle"><small>NOMOR KENDARAAN</small>
                <h2>${escapeHtml(data.plat_nomor)}</h2>
                <p>${escapeHtml(data.jenis_kendaraan)} &bull; ${escapeHtml(data.warna)}</p></section>
            <hr>${info.join('')}${highlight}<hr>
            <footer><strong>Terima kasih!</strong>
                <p>${masuk ? 'Simpan karcis ini dan tunjukkan saat pembayaran.' : 'Simpan struk ini sebagai bukti pembayaran.'}</p>
                <p>${masuk ? 'Pastikan kendaraan terkunci dengan aman.' : 'Hati-hati di perjalanan!'}</p></footer>
        </main><button onclick="window.print()">Cetak ${masuk ? 'Karcis' : 'Struk'}</button></body></html>`);
    win.document.close();
    win.focus();
}
