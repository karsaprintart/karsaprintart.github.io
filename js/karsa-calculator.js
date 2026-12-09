(function (window) {
    "use strict";

    // === KONFIGURASI TERPUSAT KARSA PRINT ART ===
    const CONFIG = {
        supabaseUrl: 'https://citfcbsciqcbjyplxfef.supabase.co',
        supabaseKey: 'sb_publishable_ab9-Z2v-0mPDO4xDyVS26w_0jv6l7rX',
        waAdmin: '628XXXXXXXXXX' // Ganti dengan nomor WhatsApp Karsa Print Art (format 628xxx tanpa + atau spasi)
    };

    const db = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
    const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    // Katalog kertas isi buku aktif V5.2 (tanpa BWS)
    const KERTAS_ISI_BUKU_V52 = [
        { code: 'BP50', label: 'Bookpaper 50 gsm (Khusus Hitam Putih)', bwOnly: true, fcOnly: false },
        { code: 'BP70', label: 'Bookpaper 70 gsm (Standar Novel)', bwOnly: false, fcOnly: false },
        { code: 'BP90', label: 'Bookpaper 90 gsm (Novel Premium)', bwOnly: false, fcOnly: false },
        { code: 'HVS70', label: 'HVS 70 gsm (Standar Buku / LKS)', bwOnly: false, fcOnly: false },
        { code: 'HVS80', label: 'HVS 80 gsm (Modul / Buku Ajar)', bwOnly: false, fcOnly: false },
        { code: 'HVS100', label: 'HVS 100 gsm (Tebal / Workbook)', bwOnly: false, fcOnly: false },
        { code: 'AP100', label: 'Art Paper 100 gsm (Full Color)', bwOnly: false, fcOnly: true },
        { code: 'MP100', label: 'Matte Paper 100 gsm (Full Color)', bwOnly: false, fcOnly: true },
        { code: 'AP120', label: 'Art Paper 120 gsm (Majalah / Katalog)', bwOnly: false, fcOnly: true },
        { code: 'MP120', label: 'Matte Paper 120 gsm (Majalah Doff)', bwOnly: false, fcOnly: true },
        { code: 'AP150', label: 'Art Paper 150 gsm (Full Color Premium)', bwOnly: false, fcOnly: true },
        { code: 'MP150', label: 'Matte Paper 150 gsm (Full Color Doff)', bwOnly: false, fcOnly: true }
    ];

    // Katalog kertas cover buku aktif V5.2 (Softcover)
    const KERTAS_COVER_BUKU_V52 = [
        { code: 'IV230', label: 'Ivory 230 gsm (Standar Softcover)' },
        { code: 'IV190', label: 'Ivory 190 gsm' },
        { code: 'IV210', label: 'Ivory 210 gsm' },
        { code: 'IV260', label: 'Ivory 260 gsm (Tebal)' },
        { code: 'IV310', label: 'Ivory 310 gsm (Ekstra Tebal)' },
        { code: 'AP150', label: 'Art Paper 150 gsm (Majalah / Booklet)' },
        { code: 'MP150', label: 'Matte Paper 150 gsm (Booklet Doff)' },
        { code: 'ASTER', label: 'Kertas Fancy Aster 230 gsm' },
        { code: 'LINEN', label: 'Kertas Fancy Linen 230 gsm' },
        { code: 'CONCORD TIPIS 160', label: 'Concord Tipis 160 gsm' },
        { code: 'CONCORD TEBAL 220', label: 'Concord Tebal 220 gsm' },
        { code: 'HVS100', label: 'HVS 100 gsm (Self-Cover)' },
        { code: 'HVS80', label: 'HVS 80 gsm (Self-Cover)' }
    ];

    const DEFAULT_KERTAS_KALENDER = [
        { code: 'AP120', label: 'Art Paper 120 gsm' },
        { code: 'AP150', label: 'Art Paper 150 gsm (Standar Isi)' },
        { code: 'MP150', label: 'Matte Paper 150 gsm' },
        { code: 'IV210', label: 'Ivory 210 gsm' },
        { code: 'IV230', label: 'Ivory 230 gsm' },
        { code: 'IV260', label: 'Ivory 260 gsm (Tebal / Cover)' },
        { code: 'HVS100', label: 'HVS 100 gsm' }
    ];

    const LABEL_UKURAN_BUKU = {
        'A6': 'A6 (10,5 x 14,8 cm)',
        '10 X 21': '10 x 21 cm (Buku Saku / DL)',
        'A5': 'A5 (14,8 x 21 cm)',
        'B5 ISO': 'B5 ISO (17,6 x 25 cm)',
        'B5 JIS': 'B5 JIS (18,2 x 25,7 cm)',
        'A4': 'A4 (21 x 29,7 cm)',
        'A3': 'A3 (29,7 x 42 cm)'
    };

    const LABEL_JILID_BUKU = {
        'PERFECT BINDING': 'Perfect Binding (Lem Punggung)',
        'JAHIT BENANG': 'Jahit Benang + Lem Punggung',
        'SPIRAL': 'Spiral Kawat (Wire-O)',
        'STAPLES TENGAH': 'Jilid Kawat / Staples Tengah'
    };

    let cacheMerch = null;
    let cacheOpsiCetak = null;

    const DEFAULT_BAHAN_STIKER = [
        { code: 'CROMO', label: 'Stiker Cromo 135 gsm (Glossy Kertas)' },
        { code: 'CROMO HVS', label: 'Stiker HVS / Cromo Doff 135 gsm (Bisa Ditulisi)' },
        { code: 'STICKER KRAFT', label: 'Stiker Kraft Cokelat 150 gsm (Vintage / Eco)' },
        { code: 'VINYL', label: 'Stiker Vinyl Putih 150 gsm (Tahan Air & Sobek)' },
        { code: 'TRANSPARANT', label: 'Stiker Transparan Bening 150 gsm (Tahan Air)' },
        { code: 'SILVER BRIGHT', label: 'Stiker Vinyl Silver Bright / Chrome 150 gsm' },
        { code: 'SILVER MATTE', label: 'Stiker Vinyl Silver Matte 150 gsm' },
        { code: 'GOLD BRIGHT', label: 'Stiker Vinyl Gold Bright 150 gsm' },
        { code: 'GOLD MATTE', label: 'Stiker Vinyl Gold Matte 150 gsm' },
        { code: 'HOLOGRAM', label: 'Stiker Hologram Pelangi 150 gsm' },
        { code: 'SEGEL/PECAH TELUR', label: 'Stiker Segel / Pecah Telur 120 gsm (Garansi)' }
    ];

    async function loadMerchCatalog() {
        if (cacheMerch) return cacheMerch;
        const { data, error } = await db.rpc('get_katalog_merchandise');
        if (!error && Array.isArray(data)) {
            cacheMerch = data;
        } else {
            console.error('Error get_katalog_merchandise:', error);
            cacheMerch = [];
        }
        return cacheMerch;
    }

    async function loadOpsiCetak() {
        if (cacheOpsiCetak) return cacheOpsiCetak;
        const { data, error } = await db.rpc('get_opsi_cetak');
        const rows = (!error && Array.isArray(data)) ? data : [];

        const mapCover = new Map(KERTAS_COVER_BUKU_V52.map(i => [i.code, i.label]));
        const mapKal = new Map(DEFAULT_KERTAS_KALENDER.map(i => [i.code, i.label]));
        const mapStiker = new Map(DEFAULT_BAHAN_STIKER.map(i => [i.code, i.label]));
        const stickerCodes = new Set(DEFAULT_BAHAN_STIKER.map(i => i.code));

        rows.forEach((r) => {
            const kode = (r.kode_bahan || r.kode_item || r.bahan || '').toString().trim().toUpperCase();
            const nama = (r.nama_bahan || r.nama_item || r.deskripsi || kode).toString().trim();
            const kat = (r.kategori || r.produk_kategori || '').toString().toUpperCase();
            if (!kode) return;

            if (stickerCodes.has(kode) || kat.includes('STIKER')) {
                if (!mapStiker.has(kode)) mapStiker.set(kode, `${nama} (${kode})`);
            } else if (kat.includes('KERTAS') || kat.includes('BAHAN') || /^(BP|BOOK|HVS|AP|MP|AC|IV)/.test(kode)) {
                if (!mapKal.has(kode)) mapKal.set(kode, `${nama} (${kode})`);
            }
        });

        cacheOpsiCetak = {
            kertasIsiBuku: KERTAS_ISI_BUKU_V52,
            kertasCoverBuku: Array.from(mapCover, ([code, label]) => ({ code, label })),
            kertasKalender: Array.from(mapKal, ([code, label]) => ({ code, label })),
            bahanStiker: Array.from(mapStiker, ([code, label]) => ({ code, label }))
        };
        return cacheOpsiCetak;
    }

    function buildWaUrl(text) {
        return `https://wa.me/${CONFIG.waAdmin}?text=${encodeURIComponent(text)}`;
    }

    function renderResultBox(el, { isWarn, title, total, unit, unitLabel = 'pcs', note, waText, hideInternalWa }) {
        el.className = 'kc-res show' + (isWarn ? ' warn' : '');
        el.innerHTML = '';

        const t = document.createElement('div');
        t.style.fontWeight = '700';
        t.style.fontSize = '13px';
        t.textContent = title;
        el.appendChild(t);

        if (!isWarn) {
            const p = document.createElement('div');
            p.className = 'kc-total';
            p.textContent = rp(total);
            el.appendChild(p);

            const u = document.createElement('div');
            u.className = 'kc-unit';
            u.textContent = `Estimasi satuan: ${rp(unit)} / ${unitLabel}`;
            el.appendChild(u);
        }

        if (note) {
            const n = document.createElement('div');
            n.style.fontSize = '12px';
            n.style.marginTop = '6px';
            n.textContent = note;
            el.appendChild(n);
        }

        if (waText && !hideInternalWa) {
            const a = document.createElement('a');
            a.className = 'kc-wa';
            a.target = '_blank';
            a.rel = 'noopener';
            a.href = buildWaUrl(waText);
            a.innerHTML = '<i class="fa fa-whatsapp"></i> Pesan / Konsultasi via WhatsApp';
            el.appendChild(a);
        }
    }


    // === FORM STIKER A3+ ===
    async function mountStikerForm(root, opts) {
        const opsi = await loadOpsiCetak();
        const bahanOptions = opsi.bahanStiker.map(b =>
            `<option value="${b.code}" ${b.code === 'VINYL' ? 'selected' : ''}>${b.label}</option>`
        ).join('');

        root.innerHTML = `
            <div class="kc-grid">
                <div class="kc-field full">
                    <label>Jenis Bahan Stiker (Ukuran A3+)</label>
                    <select class="kc-s-bhn">${bahanOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Jumlah Lembar A3+</label>
                    <input type="number" class="kc-s-qty" min="1" value="10" />
                </div>
                <div class="kc-field">
                    <label>Jenis Cutting / Potong</label>
                    <select class="kc-s-cut">
                        <option value="HALF CUT">Half Cut / Kiss Cut (Setengah Putus)</option>
                        <option value="FULL CUT">Full Cut / Die Cut (Putus Sesuai Bentuk)</option>
                        <option value="POTONG KOTAK">Potong Kotak / Persegi (Guillotine)</option>
                        <option value="TIDAK ADA">Tanpa Cutting (Lembaran Utuh A3+)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Laminasi Pelindung (1 Sisi)</label>
                    <select class="kc-s-lam">
                        <option value="TIDAK ADA">Tanpa Laminasi</option>
                        <option value="GLOSSY THERMAL">Glossy Thermal (Mengkilap)</option>
                        <option value="DOFF THERMAL">Doff Thermal (Matte / Halus)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Estimasi Isi per Lembar (Opsional)</label>
                    <input type="number" class="kc-s-pcs" min="0" value="0" placeholder="0 = hitung per lembar" />
                </div>
                <div class="kc-field full">
                    <div class="kc-hint">Area cetak efektif A3+ ±30 × 45 cm (termasuk mark sensor cutting). Minimal order cetak digital Rp 15.000 per jenis bahan.</div>
                </div>
            </div>
            <button type="button" class="kc-btn kc-s-calc">Hitung Estimasi Stiker</button>
            <div class="kc-res kc-s-res"></div>
        `;

        const resEl = root.querySelector('.kc-s-res');
        root.querySelector('.kc-s-calc').addEventListener('click', async () => {
            const payload = {
                p_bahan_stiker: root.querySelector('.kc-s-bhn').value,
                p_qty_lembar: parseInt(root.querySelector('.kc-s-qty').value, 10),
                p_laminasi: root.querySelector('.kc-s-lam').value,
                p_jenis_cutting: root.querySelector('.kc-s-cut').value,
                p_pcs_per_lembar: parseInt(root.querySelector('.kc-s-pcs').value, 10) || 0
            };

            const { data, error } = await db.rpc('hitung_harga_stiker', payload);
            if (error || !data || data.status !== 'OK') {
                renderResultBox(resEl, {
                    isWarn: true,
                    title: data?.pesan || 'Gagal menghitung harga stiker.',
                    note: error?.message || '',
                    hideInternalWa: opts.hideInternalWa
                });
                return;
            }

            const infoPcsNote = data.total_pcs_jadi > 0
                ? ` • ±${rp(data.harga_jual_pcs)}/pcs (${data.total_pcs_jadi} pcs)`
                : '';
            const infoPcsWa = data.total_pcs_jadi > 0
                ? `\n• Estimasi Jadi: ${data.total_pcs_jadi} pcs (±${rp(data.harga_jual_pcs)}/pcs)`
                : '';

            const waText = `Halo Karsa Print Art, saya ingin memesan Cetak Stiker A3+:\n• Bahan: ${data.bahan_stiker}\n• Jumlah: ${data.qty_lembar} lembar A3+\n• Cutting: ${data.jenis_cutting}\n• Laminasi: ${data.laminasi}${infoPcsWa}\n• Estimasi Total: ${rp(data.harga_jual_total)} (${rp(data.harga_jual_lembar)}/lembar)`;

            renderResultBox(resEl, {
                isWarn: false,
                title: `Stiker ${data.bahan_stiker} (${data.qty_lembar} lembar A3+)`,
                total: data.harga_jual_total,
                unit: data.harga_jual_lembar,
                unitLabel: 'lembar A3+',
                note: `Cutting: ${data.jenis_cutting} • Laminasi: ${data.laminasi}${infoPcsNote}`,
                waText,
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        });
    }


    // === FORM MERCHANDISE ===
    async function mountMerchForm(root, opts) {
        const items = await loadMerchCatalog();
        const filterKat = (opts.filterMerchKategori || '').trim().toUpperCase();
        const filtered = filterKat ? items.filter(i => i.produk_kategori === filterKat) : items;

        if (!filtered.length) {
            root.innerHTML = `<div class="kc-hint">Varian merchandise belum tersedia. Silakan konsultasi langsung via WhatsApp.</div>`;
            return;
        }

        const unikKat = [...new Set(filtered.map(i => i.kategori_tampilan))];
        const hideKatSelect = unikKat.length === 1;

        root.innerHTML = `
            <div class="kc-grid">
                <div class="kc-field" style="${hideKatSelect ? 'display:none;' : ''}">
                    <label>Kategori Merchandise</label>
                    <select class="kc-m-kat"></select>
                </div>
                <div class="kc-field ${hideKatSelect ? 'full' : ''}">
                    <label>Varian / Spesifikasi</label>
                    <select class="kc-m-var"></select>
                </div>
                <div class="kc-field">
                    <label>Jumlah Order (Pcs)</label>
                    <input type="number" class="kc-m-qty" min="1" value="50" />
                </div>
                <div class="kc-field">
                    <label>Opsi Add-on</label>
                    <select class="kc-m-addon"><option value="TANPA ADD-ON">Tanpa Add-on</option></select>
                </div>
                <div class="kc-field full">
                    <div class="kc-hint kc-m-info"></div>
                </div>
            </div>
            <button type="button" class="kc-btn kc-m-calc">Hitung Estimasi Harga</button>
            <div class="kc-res kc-m-res"></div>
        `;

        const katSel = root.querySelector('.kc-m-kat');
        const varSel = root.querySelector('.kc-m-var');
        const qtyInp = root.querySelector('.kc-m-qty');
        const addonSel = root.querySelector('.kc-m-addon');
        const infoEl = root.querySelector('.kc-m-info');
        const resEl = root.querySelector('.kc-m-res');

        unikKat.forEach(k => {
            const o = document.createElement('option');
            o.value = k;
            o.textContent = k;
            katSel.appendChild(o);
        });

        function syncVarian() {
            const kat = katSel.value;
            varSel.innerHTML = '';
            filtered.filter(i => i.kategori_tampilan === kat).forEach(v => {
                const o = document.createElement('option');
                o.value = v.kode_varian;
                o.textContent = v.nama_varian;
                varSel.appendChild(o);
            });
            if (opts.kodeVarianDefault && [...varSel.options].some(o => o.value === opts.kodeVarianDefault)) {
                varSel.value = opts.kodeVarianDefault;
            }
            syncAturan();
        }

        function syncAturan() {
            const item = filtered.find(v => v.kode_varian === varSel.value);
            if (!item) return;
            qtyInp.min = item.min_order;
            qtyInp.step = item.kelipatan_order;
            if (Number(qtyInp.value) < item.min_order) qtyInp.value = item.min_order;

            addonSel.innerHTML = '<option value="TANPA ADD-ON">Tanpa Add-on</option>';
            if (item.addon_1_label) addonSel.innerHTML += `<option value="ADD-ON 1">${item.addon_1_label}</option>`;
            if (item.addon_2_label) addonSel.innerHTML += `<option value="ADD-ON 2">${item.addon_2_label}</option>`;
            if (item.addon_3_label) addonSel.innerHTML += `<option value="ADD-ON 3">${item.addon_3_label}</option>`;

            infoEl.textContent = `${item.aturan_order} • Estimasi: ${item.estimasi_produksi}`;
        }

        katSel.addEventListener('change', syncVarian);
        varSel.addEventListener('change', syncAturan);
        syncVarian();

        root.querySelector('.kc-m-calc').addEventListener('click', async () => {
            const qty = parseInt(qtyInp.value, 10);
            const { data, error } = await db.rpc('hitung_harga_merchandise', {
                p_kode_varian: varSel.value,
                p_qty: qty,
                p_opsi_addon: addonSel.value,
                p_biaya_ekstra_pcs: 0,
                p_biaya_tambahan_order: 0
            });

            if (error || !data) {
                renderResultBox(resEl, { isWarn: true, title: 'Gagal menghitung harga.', note: error?.message || '', hideInternalWa: opts.hideInternalWa });
                return;
            }
            if (data.status !== 'OK') {
                const waWarn = `Halo Karsa Print Art, saya ingin menanyakan penawaran ${varSel.value} sebanyak ${qty} pcs.`;
                renderResultBox(resEl, {
                    isWarn: true,
                    title: data.pesan,
                    note: 'Sesuaikan jumlah atau konsultasi langsung dengan admin.',
                    waText: waWarn,
                    hideInternalWa: opts.hideInternalWa
                });
                if (opts.onCalculated) opts.onCalculated(waWarn);
                return;
            }

            const waText = `Halo Karsa Print Art, saya ingin memesan:\n• Produk: ${data.kategori_tampilan} - ${data.nama_varian}\n• Jumlah: ${data.qty} pcs\n• Add-on: ${data.addon_terpilih}\n• Estimasi Total: ${rp(data.total_harga)} (${rp(data.harga_satuan_total)}/pcs)`;
            renderResultBox(resEl, {
                isWarn: false,
                title: `${data.nama_varian} (${data.qty} pcs)`,
                total: data.total_harga,
                unit: data.harga_satuan_total,
                note: `Add-on: ${data.addon_terpilih} • ${data.estimasi_produksi}`,
                waText,
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        });
    }

    // === FORM KALENDER ===
    async function mountKalenderForm(root, opts) {
        const opsi = await loadOpsiCetak();
        const kertasIsiOptions = opsi.kertasKalender.map(k =>
            `<option value="${k.code}" ${k.code === 'AP150' ? 'selected' : ''}>${k.label}</option>`
        ).join('');
        const kertasCoverOptions = opsi.kertasKalender.map(k =>
            `<option value="${k.code}" ${k.code === 'IV260' ? 'selected' : ''}>${k.label}</option>`
        ).join('');

        root.innerHTML = `
            <div class="kc-grid">
                <div class="kc-field">
                    <label>Tipe Kalender</label>
                    <select class="kc-k-tipe">
                        <option value="KALENDER DUDUK / MEJA">Kalender Duduk / Meja</option>
                        <option value="KALENDER DINDING">Kalender Dinding</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Ukuran</label>
                    <select class="kc-k-uk">
                        <option value="15 x 21 cm (Meja Standar)">15 x 21 cm (Meja Standar)</option>
                        <option value="A5 Landscape (21 x 14,8 cm)">A5 Landscape (21 x 14,8 cm)</option>
                        <option value="A4 Portrait (21 x 29,7 cm)">A4 Portrait (21 x 29,7 cm)</option>
                        <option value="32 x 48 cm (A3+ Dinding)">32 x 48 cm (A3+ Dinding)</option>
                        <option value="38 x 54 cm (Sedang B2)">38 x 54 cm (Sedang B2)</option>
                        <option value="50 x 70 cm (Besar B2)">50 x 70 cm (Besar B2)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Jumlah Kalender (Pcs)</label>
                    <input type="number" class="kc-k-qty" min="1" value="50" />
                </div>
                <div class="kc-field">
                    <label>Jumlah Lembar Isi</label>
                    <select class="kc-k-lbr">
                        <option value="6">6 Lembar Isi (2 Bulanan)</option>
                        <option value="12">12 Lembar Isi (1 Bulanan)</option>
                        <option value="7">7 Lembar (Semua Bahan Sama)</option>
                        <option value="13">13 Lembar (Semua Bahan Sama)</option>
                        <option value="1">1 Lembar (Poster Kalender)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Kertas Isi</label>
                    <select class="kc-k-bhn">${kertasIsiOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Sisi Cetak Isi</label>
                    <select class="kc-k-sisi">
                        <option value="2 SISI">2 Sisi (Bolak-Balik)</option>
                        <option value="1 SISI">1 Sisi</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Laminasi Isi</label>
                    <select class="kc-k-lam">
                        <option value="TIDAK ADA">Tanpa Laminasi</option>
                        <option value="GLOSSY THERMAL">Glossy Thermal</option>
                        <option value="DOFF THERMAL">Doff Thermal</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Cover Kalender</label>
                    <select class="kc-k-pakai-cov">
                        <option value="YA">Pakai Cover Terpisah</option>
                        <option value="TIDAK">Tanpa Cover Terpisah</option>
                    </select>
                </div>
                <div class="kc-field kc-k-cov-field">
                    <label>Kertas Cover</label>
                    <select class="kc-k-bhn-cov">${kertasCoverOptions}</select>
                </div>
                <div class="kc-field kc-k-cov-field">
                    <label>Sisi Cetak Cover</label>
                    <select class="kc-k-sisi-cov">
                        <option value="1 SISI">1 Sisi (Depan Saja)</option>
                        <option value="2 SISI">2 Sisi (Bolak-Balik)</option>
                    </select>
                </div>
                <div class="kc-field kc-k-cov-field">
                    <label>Laminasi Cover</label>
                    <select class="kc-k-lam-cov">
                        <option value="TIDAK ADA">Tanpa Laminasi</option>
                        <option value="DOFF THERMAL">Doff Thermal</option>
                        <option value="GLOSSY THERMAL">Glossy Thermal</option>
                    </select>
                </div>
                <div class="kc-field kc-k-wrap-fin" style="display:none;">
                    <label>Finishing Dinding</label>
                    <select class="kc-k-fin">
                        <option value="KLEM SENG BESI">Klem Seng Besi</option>
                        <option value="SPIRAL HANGER">Spiral Hanger</option>
                    </select>
                </div>
            </div>
            <button type="button" class="kc-btn kc-k-calc">Hitung Estimasi Kalender</button>
            <div class="kc-res kc-k-res"></div>
        `;

        const tipeSel = root.querySelector('.kc-k-tipe');
        const sisiSel = root.querySelector('.kc-k-sisi');
        const pakaiCovSel = root.querySelector('.kc-k-pakai-cov');
        const covFields = root.querySelectorAll('.kc-k-cov-field');
        const resEl = root.querySelector('.kc-k-res');

        function syncCoverFields() {
            const pakai = pakaiCovSel.value === 'YA';
            covFields.forEach(el => {
                el.style.display = pakai ? 'flex' : 'none';
            });
        }

        tipeSel.addEventListener('change', () => {
            const isDinding = tipeSel.value === 'KALENDER DINDING';
            sisiSel.value = isDinding ? '1 SISI' : '2 SISI';
            sisiSel.disabled = isDinding;
            root.querySelector('.kc-k-wrap-fin').style.display = isDinding ? 'flex' : 'none';
        });

        pakaiCovSel.addEventListener('change', syncCoverFields);
        syncCoverFields();

        root.querySelector('.kc-k-calc').addEventListener('click', async () => {
            const tipe = tipeSel.value;
            const ukuran = root.querySelector('.kc-k-uk').value;
            const qty = parseInt(root.querySelector('.kc-k-qty').value, 10);
            const lembar = parseInt(root.querySelector('.kc-k-lbr').value, 10);
            const bahan = root.querySelector('.kc-k-bhn').value;
            const sisi = sisiSel.value;
            const lamIsi = root.querySelector('.kc-k-lam').value;

            const pakaiCover = pakaiCovSel.value;
            const bahanCover = root.querySelector('.kc-k-bhn-cov').value;
            const sisiCover = root.querySelector('.kc-k-sisi-cov').value;
            const lamCover = root.querySelector('.kc-k-lam-cov').value;

            const { data, error } = await db.rpc('hitung_harga_kalender', {
                p_tipe_kalender: tipe,
                p_ukuran_kode: ukuran,
                p_qty: qty,
                p_jml_lembar_isi: lembar,
                p_bahan_isi: bahan,
                p_sisi_isi: sisi,
                p_laminasi_isi: lamIsi,
                p_pakai_cover: pakaiCover,
                p_bahan_cover: bahanCover,
                p_sisi_cover: sisiCover,
                p_laminasi_cov: lamCover,
                p_finishing_dinding: root.querySelector('.kc-k-fin').value,
                p_laminasi_dudukan: 'DOFF THERMAL'
            });

            if (error || !data || data.status !== 'OK') {
                renderResultBox(resEl, { isWarn: true, title: data?.pesan || 'Gagal menghitung kalender.', note: error?.message || '', hideInternalWa: opts.hideInternalWa });
                return;
            }

            const infoCoverWa = pakaiCover === 'YA'
                ? `\n• Cover: ${bahanCover} (${sisiCover}, Laminasi: ${lamCover})`
                : `\n• Cover: Tanpa Cover Terpisah`;

            const infoCoverNote = pakaiCover === 'YA'
                ? ` • Cover: ${bahanCover} (${sisiCover})`
                : '';

            const waText = `Halo Karsa Print Art, saya ingin memesan Kalender:\n• Tipe: ${tipe}\n• Ukuran: ${ukuran}\n• Jumlah: ${qty} pcs\n• Isi: ${lembar} lembar (${bahan}, ${sisi}, Laminasi: ${lamIsi})${infoCoverWa}\n• Estimasi Total: ${rp(data.harga_jual_total)} (${rp(data.harga_jual_satuan)}/pcs)`;
            renderResultBox(resEl, {
                isWarn: false,
                title: `${tipe} (${qty} pcs)`,
                total: data.harga_jual_total,
                unit: data.harga_jual_satuan,
                note: `${ukuran} • Isi: ${lembar} lbr ${bahan}${infoCoverNote}`,
                waText,
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        });
    }

    // === FORM BUKU (SESUAI ATURAN HPP V5.2) ===
    async function mountBukuForm(root, opts) {
        const opsi = await loadOpsiCetak();

        const ukuranOptions = Object.entries(LABEL_UKURAN_BUKU).map(([code, label]) =>
            `<option value="${code}" ${code === 'A5' ? 'selected' : ''}>${label}</option>`
        ).join('');

        const jilidOptions = Object.entries(LABEL_JILID_BUKU).map(([code, label]) =>
            `<option value="${code}">${label}</option>`
        ).join('');

        const kertasCoverOptions = opsi.kertasCoverBuku.map(k =>
            `<option value="${k.code}" ${k.code === 'IV230' ? 'selected' : ''}>${k.label}</option>`
        ).join('');

        root.innerHTML = `
            <div class="kc-grid">
                <div class="kc-field">
                    <label>Ukuran Buku</label>
                    <select class="kc-b-uk">${ukuranOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Orientasi Buku</label>
                    <select class="kc-b-orient">
                        <option value="Portrait" selected>Portrait (Tegak)</option>
                        <option value="Landscape">Landscape (Mendatar)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Jumlah Cetak (Eks)</label>
                    <input type="number" class="kc-b-qty" min="1" value="50" />
                </div>
                <div class="kc-field">
                    <label>Total Halaman Isi</label>
                    <input type="number" class="kc-b-hal" min="1" value="100" />
                </div>
                <div class="kc-field">
                    <label>Warna Cetak Isi</label>
                    <select class="kc-b-warna">
                        <option value="HITAM PUTIH" selected>Hitam Putih (BW)</option>
                        <option value="FULL COLOR">Full Color</option>
                        <option value="CAMPURAN">Campuran (BW + Full Color) — Konsultasi WA</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Sisi Cetak Isi</label>
                    <select class="kc-b-sisi">
                        <option value="2 SISI" selected>2 Sisi (Bolak-Balik)</option>
                        <option value="1 SISI">1 Sisi</option>
                    </select>
                </div>
                <div class="kc-field full">
                    <label>Bahan Kertas Isi</label>
                    <select class="kc-b-bhn"></select>
                </div>

                <!-- PEMISAHAN JENIS JILID & JENIS COVER (V5.2) -->
                <div class="kc-field">
                    <label>Jenis Jilid</label>
                    <select class="kc-b-jld">${jilidOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Jenis Cover</label>
                    <select class="kc-b-cov-type">
                        <option value="SOFTCOVER" selected>Softcover</option>
                        <option value="HARDCOVER">Hardcover (Board + Pelapis IV190)</option>
                    </select>
                </div>

                <!-- SPESIFIKASI COVER DINAMIS -->
                <div class="kc-field">
                    <label>Bahan Kertas Cover</label>
                    <select class="kc-b-bhn-cov">${kertasCoverOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Sisi Cetak Cover</label>
                    <select class="kc-b-sisi-cov">
                        <option value="1 SISI" selected>1 Sisi (Depan Saja)</option>
                        <option value="2 SISI">2 Sisi (Bolak-Balik)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Laminasi Cover</label>
                    <select class="kc-b-lam-cov">
                        <option value="DOFF THERMAL" selected>Doff Thermal</option>
                        <option value="GLOSSY THERMAL">Glossy Thermal</option>
                        <option value="TIDAK ADA">Tanpa Laminasi</option>
                    </select>
                </div>
                <div class="kc-field kc-b-endpaper-wrap" style="display:none;">
                    <label>Cetak Endpaper (IV190)</label>
                    <select class="kc-b-endpaper">
                        <option value="1 SISI" selected>1 Sisi (Bahan IV190)</option>
                        <option value="2 SISI">2 Sisi (Bahan IV190)</option>
                        <option value="TIDAK ADA">Tanpa Cetak Endpaper</option>
                    </select>
                </div>

                <div class="kc-field full">
                    <div class="kc-hint kc-b-rule-hint"></div>
                </div>
            </div>
            <button type="button" class="kc-btn kc-b-calc">Hitung Estimasi Buku</button>
            <div class="kc-res kc-b-res"></div>
        `;

        const ukSel = root.querySelector('.kc-b-uk');
        const orientSel = root.querySelector('.kc-b-orient');
        const qtyInp = root.querySelector('.kc-b-qty');
        const halInp = root.querySelector('.kc-b-hal');
        const warnaSel = root.querySelector('.kc-b-warna');
        const sisiIsiSel = root.querySelector('.kc-b-sisi');
        const bhnIsiSel = root.querySelector('.kc-b-bhn');
        const jldSel = root.querySelector('.kc-b-jld');
        const covTypeSel = root.querySelector('.kc-b-cov-type');
        const bhnCovSel = root.querySelector('.kc-b-bhn-cov');
        const sisiCovSel = root.querySelector('.kc-b-sisi-cov');
        const lamCovSel = root.querySelector('.kc-b-lam-cov');
        const endpaperWrap = root.querySelector('.kc-b-endpaper-wrap');
        const endpaperSel = root.querySelector('.kc-b-endpaper');
        const ruleHint = root.querySelector('.kc-b-rule-hint');
        const calcBtn = root.querySelector('.kc-b-calc');
        const resEl = root.querySelector('.kc-b-res');

        let lastSoftcoverBahan = 'IV230';
        let lastSoftcoverSisi = '1 SISI';

        function syncKertasIsiOptions() {
            const warna = warnaSel.value;
            const prevVal = bhnIsiSel.value;
            const list = opsi.kertasIsiBuku.filter(k => {
                if (warna === 'HITAM PUTIH') return !k.fcOnly;
                if (warna === 'FULL COLOR') return !k.bwOnly;
                return true; // CAMPURAN menampilkan semua kertas isi buku
            });

            bhnIsiSel.innerHTML = list.map(k => `<option value="${k.code}">${k.label}</option>`).join('');
            if (list.some(k => k.code === prevVal)) {
                bhnIsiSel.value = prevVal;
            } else if (list.some(k => k.code === 'HVS70')) {
                bhnIsiSel.value = 'HVS70';
            }
        }

        function buildBukuWaText(spec, hargaData) {
            const ukuranText = LABEL_UKURAN_BUKU[spec.ukuran] || spec.ukuran;
            const jilidText = LABEL_JILID_BUKU[spec.jilid] || spec.jilid;
            const coverSpec = spec.coverType === 'HARDCOVER'
                ? `Hardcover (Pelapis IV190 2 Sisi, Laminasi: ${spec.lamCover} 1 Sisi, Endpaper: ${spec.endpaper})`
                : `Softcover (${spec.bahanCover}, ${spec.sisiCover}, Laminasi: ${spec.lamCover})`;

            const lines = [
                `Halo Karsa Print Art, saya ingin konsultasi / memesan Cetak Buku:`,
                `• Ukuran & Orientasi: ${ukuranText} — ${spec.orientasi}`,
                `• Jumlah Cetak: ${spec.qty} eks`,
                `• Isi Buku: ${spec.totalHalaman} halaman (${spec.warnaIsi}, ${spec.sisiIsi}, Kertas ${spec.bahanIsi})`,
                `• Jilid & Cover: ${jilidText} — ${coverSpec}`
            ];

            if (hargaData) {
                lines.push(`• Estimasi Total: ${rp(hargaData.total)} (${rp(hargaData.satuan)}/eks)`);
            } else {
                lines.push(`• Catatan: Halaman isi campuran (BW + Full Color), mohon bantu hitung estimasi terbaik.`);
            }
            return lines.join('\n');
        }

        function getCurrentSpec() {
            return {
                ukuran: ukSel.value,
                orientasi: orientSel.value,
                qty: parseInt(qtyInp.value, 10) || 1,
                totalHalaman: parseInt(halInp.value, 10) || 1,
                warnaIsi: warnaSel.value,
                sisiIsi: sisiIsiSel.value,
                bahanIsi: bhnIsiSel.value,
                jilid: jldSel.value,
                coverType: covTypeSel.value,
                bahanCover: bhnCovSel.value,
                sisiCover: sisiCovSel.value,
                lamCover: lamCovSel.value,
                endpaper: endpaperSel.value
            };
        }

        function renderCampuranNotice() {
            const spec = getCurrentSpec();
            const waText = buildBukuWaText(spec, null);
            renderResultBox(resEl, {
                isWarn: true,
                title: 'Halaman Isi Campuran (Hitam Putih + Full Color)',
                note: 'Untuk buku dengan komposisi halaman BW dan Full Color campuran, penempatan imposisi & perhitungan harga paling hemat akan dihitung langsung oleh tim Karsa Print Art via WhatsApp.',
                waText,
                waLabel: 'Konsultasi Halaman Campuran via WhatsApp',
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        }

        function syncBookRules() {
            const isStaples = jldSel.value === 'STAPLES TENGAH';
            if (isStaples) {
                covTypeSel.value = 'SOFTCOVER';
                covTypeSel.disabled = true;
            } else {
                covTypeSel.disabled = false;
            }

            const isHardcover = covTypeSel.value === 'HARDCOVER';

            if (isHardcover) {
                if (!bhnCovSel.disabled) {
                    lastSoftcoverBahan = bhnCovSel.value;
                    lastSoftcoverSisi = sisiCovSel.value;
                }
                bhnCovSel.value = 'IV190';
                bhnCovSel.disabled = true;
                sisiCovSel.value = '2 SISI';
                sisiCovSel.disabled = true;
                endpaperWrap.style.display = 'flex';
            } else {
                if (bhnCovSel.disabled) {
                    bhnCovSel.value = lastSoftcoverBahan;
                    sisiCovSel.value = lastSoftcoverSisi;
                }
                bhnCovSel.disabled = false;
                sisiCovSel.disabled = false;
                endpaperWrap.style.display = 'none';
            }

            // Pesan panduan aturan V5.2 dinamis
            const hints = [];
            if (isStaples) {
                hints.push('Jilid Staples Tengah khusus Softcover (min. ongkos jilid Rp 15.000).');
            }
            if (isHardcover) {
                hints.push('Hardcover V5.2: bahan pelapis cover terkunci IV190 (cetak 2 Sisi, laminasi 1 Sisi) + karton board & endpaper IV190.');
            } else {
                hints.push('Softcover V5.2: jika bahan & sisi cover sama dengan isi Full Color pada mesin A3+, minimal order Rp 15.000 digabung.');
            }
            if (jldSel.value === 'JAHIT BENANG') {
                hints.push('Jahit Benang dihitung per katern (maks. 600 gsm/katern) + Perfect Binding.');
            }
            ruleHint.textContent = hints.join(' ');

            // Mode halaman campuran langsung diarahkan ke konsultasi WA
            if (warnaSel.value === 'CAMPURAN') {
                calcBtn.textContent = 'Siapkan Pesan Konsultasi WA';
                renderCampuranNotice();
            } else {
                calcBtn.textContent = 'Hitung Estimasi Buku';
                resEl.classList.remove('show');
            }
        }

        warnaSel.addEventListener('change', () => {
            syncKertasIsiOptions();
            syncBookRules();
        });
        jldSel.addEventListener('change', syncBookRules);
        covTypeSel.addEventListener('change', syncBookRules);

        // Perbarui link WA otomatis saat input berubah pada mode CAMPURAN
        [ukSel, orientSel, qtyInp, halInp, sisiIsiSel, bhnIsiSel, bhnCovSel, sisiCovSel, lamCovSel, endpaperSel].forEach(el => {
            el.addEventListener('change', () => {
                if (warnaSel.value === 'CAMPURAN') renderCampuranNotice();
            });
        });

        syncKertasIsiOptions();
        syncBookRules();

        calcBtn.addEventListener('click', async () => {
            const spec = getCurrentSpec();

            if (spec.warnaIsi === 'CAMPURAN') {
                renderCampuranNotice();
                return;
            }

            if (spec.qty < 1 || spec.totalHalaman < 1) {
                renderResultBox(resEl, {
                    isWarn: true,
                    title: 'Jumlah cetak dan total halaman minimal 1.',
                    hideInternalWa: opts.hideInternalWa
                });
                return;
            }

            // Validasi imposisi A3 Landscape sesuai Imposisi Cover_DB V5.2
            if (spec.ukuran === 'A3' && spec.orientasi === 'Landscape' && !(spec.jilid === 'SPIRAL' && spec.coverType === 'HARDCOVER')) {
                const waA3 = buildBukuWaText(spec, null);
                renderResultBox(resEl, {
                    isWarn: true,
                    title: 'Ukuran A3 Landscape hanya mendukung Hardcover Spiral',
                    note: 'Pada mesin produksi standar, bentangan cover A3 Landscape hanya muat untuk jilid Hardcover Spiral. Silakan ubah ke Portrait, pilih Hardcover Spiral, atau konsultasikan via WhatsApp.',
                    waText: waA3,
                    waLabel: 'Konsultasi Ukuran Custom via WhatsApp',
                    hideInternalWa: opts.hideInternalWa
                });
                if (opts.onCalculated) opts.onCalculated(waA3);
                return;
            }

            const payload = {
                p_ukuran_kode: spec.ukuran,
                p_orientasi: spec.orientasi,
                p_qty: spec.qty,
                p_total_halaman: spec.totalHalaman,
                p_warna_isi: spec.warnaIsi,
                p_bahan_isi: spec.bahanIsi,
                p_sisi_isi: spec.sisiIsi,
                p_jenis_jilid: spec.jilid,
                p_jenis_cover: spec.coverType,
                p_bahan_cover: spec.coverType === 'HARDCOVER' ? 'IV190' : spec.bahanCover,
                p_sisi_cover: spec.coverType === 'HARDCOVER' ? '2 SISI' : spec.sisiCover,
                p_laminasi_cover: spec.lamCover,
                p_cetak_endpaper: spec.coverType === 'HARDCOVER' ? spec.endpaper : 'TIDAK ADA'
            };

            const { data, error } = await db.rpc('hitung_harga_buku', payload);
            if (error || !data || data.status !== 'OK') {
                renderResultBox(resEl, {
                    isWarn: true,
                    title: data?.pesan || 'Gagal menghitung harga buku.',
                    note: error?.message || '',
                    hideInternalWa: opts.hideInternalWa
                });
                return;
            }

            const total = data.harga_jual_total || data.total_harga || 0;
            const satuan = data.harga_jual_satuan || Math.round(total / spec.qty);
            const waText = buildBukuWaText(spec, { total, satuan });

            const ringkasanCover = spec.coverType === 'HARDCOVER'
                ? `Hardcover (IV190, Lam ${spec.lamCover}, Endpaper ${spec.endpaper})`
                : `Softcover (${spec.bahanCover}, ${spec.sisiCover}, Lam ${spec.lamCover})`;

            renderResultBox(resEl, {
                isWarn: false,
                title: `Cetak Buku ${spec.ukuran} ${spec.orientasi} (${spec.qty} eks)`,
                total,
                unit: satuan,
                note: `${spec.totalHalaman} hal (${spec.warnaIsi}, ${spec.bahanIsi}, ${spec.sisiIsi}) • ${LABEL_JILID_BUKU[spec.jilid]} • ${ringkasanCover}`,
                waText,
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        });
    }

    // === API UTAMA UNTUK DIPANGGIL DI INDEX.HTML & KALKULATOR.HTML ===
    window.KarsaCalc = {
        config: CONFIG,
        db,
        buildWaUrl,
        async render(containerId, options = {}) {
            const container = document.getElementById(containerId);
            if (!container) return;

            const mode = (options.mode || 'ALL').toUpperCase();
            if (mode === 'MANUAL_WA') {
                container.innerHTML = '';
                return;
            }

            container.innerHTML = `<div class="kc-wrap"><div class="kc-title"><i class="fa fa-calculator"></i> Simulasi Estimasi Harga</div><div class="kc-body">Memuat opsi...</div></div>`;
            const body = container.querySelector('.kc-body');

            if (mode === 'BUKU') return mountBukuForm(body, options);
            if (mode === 'KALENDER') return mountKalenderForm(body, options);
            if (mode === 'STIKER') return mountStikerForm(body, options);
            if (mode === 'MERCHANDISE') return mountMerchForm(body, options);

            // Mode ALL (4 Tab untuk halaman kalkulator.html)
            container.innerHTML = `
                <div class="kc-wrap">
                    <div class="kc-tabs">
                        <button type="button" class="kc-tab active" data-t="MERCHANDISE">Merchandise</button>
                        <button type="button" class="kc-tab" data-t="STIKER">Stiker A3+</button>
                        <button type="button" class="kc-tab" data-t="KALENDER">Kalender</button>
                        <button type="button" class="kc-tab" data-t="BUKU">Buku</button>
                    </div>
                    <div class="kc-body"></div>
                </div>
            `;
            const tabBody = container.querySelector('.kc-body');
            const tabs = container.querySelectorAll('.kc-tab');

            async function openMode(m) {
                tabs.forEach(b => b.classList.toggle('active', b.dataset.t === m));
                if (m === 'BUKU') await mountBukuForm(tabBody, options);
                else if (m === 'KALENDER') await mountKalenderForm(tabBody, options);
                else if (m === 'STIKER') await mountStikerForm(tabBody, options);
                else await mountMerchForm(tabBody, options);
            }

            tabs.forEach(btn => btn.addEventListener('click', () => openMode(btn.dataset.t)));
            await openMode('MERCHANDISE');
        }
    };
})(window);