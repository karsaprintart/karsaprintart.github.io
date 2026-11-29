(function (window) {
    "use strict";

    // === KONFIGURASI TERPUSAT KARSA PRINT ART ===
    const CONFIG = {
        supabaseUrl: 'https://citfcbsciqcbjyplxfef.supabase.co',
        supabaseKey: 'sb_publishable_ab9-Z2v-0mPDO4xDyVS26w_0jv6l7rX',
        waAdmin: '6285743635062' // Ganti dengan nomor WhatsApp Karsa Print Art (format 628xxx tanpa + atau spasi)
    };

    const db = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
    const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

    // Daftar kertas lengkap sebagai cadangan & pelengkap dari tabel master
    const DEFAULT_KERTAS_BUKU = [
        { code: 'BOOKPAPER57', label: 'Bookpaper 57.5 gsm (Ringan Novel)' },
        { code: 'BOOKPAPER72', label: 'Bookpaper 72 gsm (Standar Novel)' },
        { code: 'HVS70', label: 'HVS 70 gsm' },
        { code: 'HVS80', label: 'HVS 80 gsm (Modul / Buku Ajar)' },
        { code: 'HVS100', label: 'HVS 100 gsm (Tebal)' },
        { code: 'AP120', label: 'Art Paper 120 gsm (Majalah / Katalog)' },
        { code: 'AP150', label: 'Art Paper 150 gsm (Full Color Premium)' },
        { code: 'MP120', label: 'Matte Paper 120 gsm' },
        { code: 'MP150', label: 'Matte Paper 150 gsm' },
        { code: 'AC210', label: 'Art Carton 210 gsm' },
        { code: 'AC230', label: 'Art Carton 230 gsm' }
    ];

    const DEFAULT_KERTAS_KALENDER = [
        { code: 'AP120', label: 'Art Paper 120 gsm' },
        { code: 'AP150', label: 'Art Paper 150 gsm (Standar Kalender)' },
        { code: 'MP150', label: 'Matte Paper 150 gsm' },
        { code: 'AC210', label: 'Art Carton 210 gsm' },
        { code: 'AC230', label: 'Art Carton 230 gsm' },
        { code: 'AC260', label: 'Art Carton 260 gsm (Tebal)' },
        { code: 'IV210', label: 'Ivory 210 gsm' },
        { code: 'IV230', label: 'Ivory 230 gsm' },
        { code: 'HVS100', label: 'HVS 100 gsm' }
    ];

    let cacheMerch = null;
    let cacheOpsiCetak = null;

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

        const mapBuku = new Map(DEFAULT_KERTAS_BUKU.map(i => [i.code, i.label]));
        const mapKal = new Map(DEFAULT_KERTAS_KALENDER.map(i => [i.code, i.label]));

        rows.forEach((r) => {
            const kode = (r.kode_bahan || r.kode_item || r.bahan || '').toString().trim().toUpperCase();
            const nama = (r.nama_bahan || r.nama_item || r.deskripsi || kode).toString().trim();
            const kat = (r.kategori || r.produk_kategori || '').toString().toUpperCase();
            if (kode && (kat.includes('KERTAS') || kat.includes('BAHAN') || /^(BP|BOOK|HVS|AP|MP|AC|IV)/.test(kode))) {
                if (!mapBuku.has(kode)) mapBuku.set(kode, `${nama} (${kode})`);
                if (!mapKal.has(kode)) mapKal.set(kode, `${nama} (${kode})`);
            }
        });

        cacheOpsiCetak = {
            kertasBuku: Array.from(mapBuku, ([code, label]) => ({ code, label })),
            kertasKalender: Array.from(mapKal, ([code, label]) => ({ code, label }))
        };
        return cacheOpsiCetak;
    }

    function injectStyles() {
        if (document.getElementById('karsa-calc-style')) return;
        const style = document.createElement('style');
        style.id = 'karsa-calc-style';
        style.textContent = `
            .kc-wrap { background: #F8FAFC; border: 1px solid #D9E2EC; border-radius: 10px; padding: 16px; margin-top: 14px; }
            .kc-title { font-weight: 700; color: #1B365D; font-size: 15px; margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }
            .kc-tabs { display: flex; gap: 6px; margin-bottom: 14px; border-bottom: 1px solid #D9E2EC; padding-bottom: 8px; }
            .kc-tab { flex: 1; padding: 8px 10px; border: 1px solid #D9E2EC; border-radius: 6px; background: #fff; color: #1B365D; font-weight: 600; font-size: 13px; cursor: pointer; }
            .kc-tab.active { background: #1B365D; color: #fff; border-color: #1B365D; }
            .kc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            @media (max-width: 575px) { .kc-grid { grid-template-columns: 1fr; } }
            .kc-field { display: flex; flex-direction: column; gap: 4px; }
            .kc-field.full { grid-column: 1 / -1; }
            .kc-field label { font-size: 12px; font-weight: 600; color: #1E293B; margin: 0; }
            .kc-field select, .kc-field input {
                width: 100%; height: 38px; padding: 6px 10px; border: 1px solid #CBD5E1;
                border-radius: 6px; font-size: 13px; background: #fff; color: #1E293B;
            }
            .kc-hint { font-size: 12px; color: #475569; background: #EBF1F8; padding: 8px 10px; border-radius: 6px; border-left: 3px solid #195EBF; }
            .kc-btn {
                margin-top: 12px; width: 100%; height: 42px; border: none; border-radius: 21px;
                background: #1B365D; color: #fff; font-weight: 600; font-size: 13px;
                text-transform: uppercase; letter-spacing: 0.5px; cursor: pointer; transition: 0.2s;
            }
            .kc-btn:hover { background: #195EBF; }
            .kc-res { margin-top: 12px; padding: 12px 14px; border-radius: 8px; background: #fff; border: 1px solid #CBD5E1; display: none; }
            .kc-res.show { display: block; }
            .kc-res.warn { background: #FFFBEB; border-color: #FCD34D; color: #92400E; }
            .kc-total { font-size: 20px; font-weight: 800; color: #1B365D; margin: 2px 0; }
            .kc-unit { font-size: 12px; color: #64748B; }
            .kc-wa {
                display: flex; align-items: center; justify-content: center; gap: 6px;
                margin-top: 10px; width: 100%; height: 40px; border-radius: 20px;
                background: #F4A905; color: #1B365D !important; font-weight: 700; font-size: 13px; text-decoration: none !important;
            }
            .kc-wa:hover { background: #FCD14F; }
        `;
        document.head.appendChild(style);
    }

    function buildWaUrl(text) {
        return `https://wa.me/${CONFIG.waAdmin}?text=${encodeURIComponent(text)}`;
    }

    function renderResultBox(el, { isWarn, title, total, unit, note, waText, hideInternalWa }) {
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
            u.textContent = `Estimasi satuan: ${rp(unit)} / pcs`;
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
        const kertasOptions = opsi.kertasKalender.map(k => `<option value="${k.code}">${k.label}</option>`).join('');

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
                        <option value="7">7 Lembar (6 Isi + 1 Cover)</option>
                        <option value="13">13 Lembar (12 Isi + 1 Cover)</option>
                        <option value="6">6 Lembar (2 Bulanan)</option>
                        <option value="12">12 Lembar (1 Bulanan)</option>
                        <option value="1">1 Lembar (Poster Kalender)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Kertas Isi</label>
                    <select class="kc-k-bhn">${kertasOptions}</select>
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
                <div class="kc-field kc-k-wrap-dud">
                    <label>Laminasi Dudukan</label>
                    <select class="kc-k-dud">
                        <option value="DOFF THERMAL">Doff Thermal</option>
                        <option value="GLOSSY THERMAL">Glossy Thermal</option>
                        <option value="TIDAK ADA">Tanpa Laminasi</option>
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
        const resEl = root.querySelector('.kc-k-res');

        tipeSel.addEventListener('change', () => {
            const isDinding = tipeSel.value === 'KALENDER DINDING';
            sisiSel.value = isDinding ? '1 SISI' : '2 SISI';
            sisiSel.disabled = isDinding;
            root.querySelector('.kc-k-wrap-dud').style.display = isDinding ? 'none' : 'flex';
            root.querySelector('.kc-k-wrap-fin').style.display = isDinding ? 'flex' : 'none';
        });

        root.querySelector('.kc-k-calc').addEventListener('click', async () => {
            const tipe = tipeSel.value;
            const ukuran = root.querySelector('.kc-k-uk').value;
            const qty = parseInt(root.querySelector('.kc-k-qty').value, 10);
            const lembar = parseInt(root.querySelector('.kc-k-lbr').value, 10);
            const bahan = root.querySelector('.kc-k-bhn').value;
            const sisi = sisiSel.value;

            const { data, error } = await db.rpc('hitung_harga_kalender', {
                p_tipe_kalender: tipe,
                p_ukuran_kode: ukuran,
                p_qty: qty,
                p_jml_lembar_isi: lembar,
                p_bahan_isi: bahan,
                p_sisi_isi: sisi,
                p_laminasi_isi: root.querySelector('.kc-k-lam').value,
                p_pakai_cover: 'TIDAK',
                p_bahan_cover: 'IV230',
                p_sisi_cover: '1 SISI',
                p_laminasi_cov: 'TIDAK ADA',
                p_finishing_dinding: root.querySelector('.kc-k-fin').value,
                p_laminasi_dudukan: root.querySelector('.kc-k-dud').value
            });

            if (error || !data || data.status !== 'OK') {
                renderResultBox(resEl, { isWarn: true, title: data?.pesan || 'Gagal menghitung kalender.', note: error?.message || '', hideInternalWa: opts.hideInternalWa });
                return;
            }

            const waText = `Halo Karsa Print Art, saya ingin memesan Kalender:\n• Tipe: ${tipe}\n• Ukuran: ${ukuran}\n• Jumlah: ${qty} pcs (${lembar} lembar, ${bahan}, ${sisi})\n• Estimasi Total: ${rp(data.harga_jual_total)} (${rp(data.harga_jual_satuan)}/pcs)`;
            renderResultBox(resEl, {
                isWarn: false,
                title: `${tipe} (${qty} pcs)`,
                total: data.harga_jual_total,
                unit: data.harga_jual_satuan,
                note: `${ukuran} • ${lembar} lembar • ${bahan}`,
                waText,
                hideInternalWa: opts.hideInternalWa
            });
            if (opts.onCalculated) opts.onCalculated(waText);
        });
    }

    // === FORM BUKU ===
    async function mountBukuForm(root, opts) {
        const opsi = await loadOpsiCetak();
        const kertasOptions = opsi.kertasBuku.map(k => `<option value="${k.code}">${k.label}</option>`).join('');

        root.innerHTML = `
            <div class="kc-grid">
                <div class="kc-field">
                    <label>Ukuran Buku</label>
                    <select class="kc-b-uk">
                        <option value="A5 (14,8 x 21 cm)">A5 (14,8 x 21 cm)</option>
                        <option value="B5 (17,6 x 25 cm)">B5 (17,6 x 25 cm)</option>
                        <option value="A4 (21 x 29,7 cm)">A4 (21 x 29,7 cm)</option>
                        <option value="14 x 20 cm (Novel)">14 x 20 cm (Novel)</option>
                        <option value="13 x 19 cm (Saku)">13 x 19 cm (Saku)</option>
                    </select>
                </div>
                <div class="kc-field">
                    <label>Jumlah Cetak (Eks)</label>
                    <input type="number" class="kc-b-qty" min="1" value="50" />
                </div>
                <div class="kc-field">
                    <label>Halaman Hitam Putih (BW)</label>
                    <input type="number" class="kc-b-bw" min="0" value="100" />
                </div>
                <div class="kc-field">
                    <label>Halaman Full Color (FC)</label>
                    <input type="number" class="kc-b-fc" min="0" value="0" />
                </div>
                <div class="kc-field">
                    <label>Kertas Isi</label>
                    <select class="kc-b-bhn">${kertasOptions}</select>
                </div>
                <div class="kc-field">
                    <label>Jenis Jilid</label>
                    <select class="kc-b-jld">
                        <option value="SOFTCOVER LEM PANAS">Softcover Lem Panas</option>
                        <option value="JILID KAWAT / STAPLES">Jilid Kawat / Staples Tengah</option>
                        <option value="SPIRAL KAWAT">Spiral Kawat</option>
                        <option value="JILID JAHIT BENANG">Jilid Jahit Benang</option>
                        <option value="HARDCOVER">Hardcover</option>
                    </select>
                </div>
            </div>
            <button type="button" class="kc-btn kc-b-calc">Hitung Estimasi Buku</button>
            <div class="kc-res kc-b-res"></div>
        `;

        const resEl = root.querySelector('.kc-b-res');
        root.querySelector('.kc-b-calc').addEventListener('click', async () => {
            const payload = {
                p_ukuran_kode: root.querySelector('.kc-b-uk').value,
                p_qty: parseInt(root.querySelector('.kc-b-qty').value, 10),
                p_hal_bw: parseInt(root.querySelector('.kc-b-bw').value, 10),
                p_hal_fc: parseInt(root.querySelector('.kc-b-fc').value, 10),
                p_bahan_isi: root.querySelector('.kc-b-bhn').value,
                p_jenis_jilid: root.querySelector('.kc-b-jld').value
            };

            const { data, error } = await db.rpc('hitung_harga_buku', payload);
            if (error || !data || data.status !== 'OK') {
                renderResultBox(resEl, { isWarn: true, title: data?.pesan || 'Gagal menghitung harga buku.', note: error?.message || '', hideInternalWa: opts.hideInternalWa });
                return;
            }

            const total = data.harga_jual_total || data.total_harga || 0;
            const satuan = data.harga_jual_satuan || Math.round(total / payload.p_qty);
            const waText = `Halo Karsa Print Art, saya ingin memesan Cetak Buku:\n• Ukuran: ${payload.p_ukuran_kode}\n• Jumlah: ${payload.p_qty} eks\n• Isi: ${payload.p_hal_bw} hal BW + ${payload.p_hal_fc} hal FC (${payload.p_bahan_isi})\n• Jilid: ${payload.p_jenis_jilid}\n• Estimasi Total: ${rp(total)} (${rp(satuan)}/eks)`;
            renderResultBox(resEl, {
                isWarn: false,
                title: `Cetak Buku ${payload.p_ukuran_kode} (${payload.p_qty} eks)`,
                total,
                unit: satuan,
                note: `${payload.p_hal_bw} hal BW + ${payload.p_hal_fc} hal FC • ${payload.p_bahan_isi} • ${payload.p_jenis_jilid}`,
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
            injectStyles();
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
            if (mode === 'MERCHANDISE') return mountMerchForm(body, options);

            // Mode ALL (3 Tab untuk halaman kalkulator.html)
            container.innerHTML = `
                <div class="kc-wrap">
                    <div class="kc-tabs">
                        <button type="button" class="kc-tab active" data-t="MERCHANDISE">Merchandise</button>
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
                else await mountMerchForm(tabBody, options);
            }

            tabs.forEach(btn => btn.addEventListener('click', () => openMode(btn.dataset.t)));
            await openMode('MERCHANDISE');
        }
    };
})(window);
