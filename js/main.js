(function ($) {
    "use strict";

    /*[ Load page ]
    ===========================================================*/
    $(".animsition").animsition({
        inClass: 'fade-in',
        outClass: 'fade-out',
        inDuration: 1500,
        outDuration: 800,
        linkElement: '.animsition-link',
        loading: true,
        loadingParentElement: 'html',
        loadingClass: 'animsition-loading-1',
        loadingInner: '<div class="loader05"></div>',
        timeout: false,
        timeoutCountdown: 5000,
        onLoadEvent: true,
        browser: [ 'animation-duration', '-webkit-animation-duration'],
        overlay : false,
        overlayClass : 'animsition-overlay-slide',
        overlayParentElement : 'html',
        transition: function(url){ window.location.href = url; }
    });
    
    /*[ Back to top ]
    ===========================================================*/
    var windowH = $(window).height()/2;

    $(window).on('scroll',function(){
        if ($(this).scrollTop() > windowH) {
            $("#myBtn").css('display','flex');
        } else {
            $("#myBtn").css('display','none');
        }
    });

    $('#myBtn').on("click", function(){
        $('html, body').animate({scrollTop: 0}, 300);
    });


    /*==================================================================
    [ Fixed Header ]*/
    var headerDesktop = $('.container-menu-desktop');
    var wrapMenu = $('.wrap-menu-desktop');
    var posWrapHeader = $('.top-bar').length > 0 ? $('.top-bar').height() : 0;

    if($(window).scrollTop() > posWrapHeader) {
        $(headerDesktop).addClass('fix-menu-desktop');
        $(wrapMenu).css('top',0); 
    } else {
        $(headerDesktop).removeClass('fix-menu-desktop');
        $(wrapMenu).css('top',posWrapHeader - $(this).scrollTop()); 
    }

    $(window).on('scroll',function(){
        if($(this).scrollTop() > posWrapHeader) {
            $(headerDesktop).addClass('fix-menu-desktop');
            $(wrapMenu).css('top',0); 
        } else {
            $(headerDesktop).removeClass('fix-menu-desktop');
            $(wrapMenu).css('top',posWrapHeader - $(this).scrollTop()); 
        } 
    });


    /*==================================================================
    [ Menu mobile ]*/
    $('.btn-show-menu-mobile').on('click', function(){
        $(this).toggleClass('is-active');
        $('.menu-mobile').slideToggle();
    });

    var arrowMainMenu = $('.arrow-main-menu-m');

    for(var i=0; i<arrowMainMenu.length; i++){
        $(arrowMainMenu[i]).on('click', function(){
            $(this).parent().find('.sub-menu-m').slideToggle();
            $(this).toggleClass('turn-arrow-main-menu-m');
        });
    }

    $(window).resize(function(){
        if($(window).width() >= 992){
            if($('.menu-mobile').css('display') == 'block') {
                $('.menu-mobile').css('display','none');
                $('.btn-show-menu-mobile').toggleClass('is-active');
            }

            $('.sub-menu-m').each(function(){
                if($(this).css('display') == 'block') {
                    $(this).css('display','none');
                    $(arrowMainMenu).removeClass('turn-arrow-main-menu-m');
                }
            });
        }
    });


    /*==================================================================
    [ Show / hide modal search ]*/
    $('.js-show-modal-search').on('click', function(){
        $('.modal-search-header').addClass('show-modal-search');
        $(this).css('opacity','0');
    });

    $('.js-hide-modal-search').on('click', function(){
        $('.modal-search-header').removeClass('show-modal-search');
        $('.js-show-modal-search').css('opacity','1');
    });

    $('.container-search-header').on('click', function(e){
        e.stopPropagation();
    });


    /*==================================================================
    [ Filter / Search product panel toggle ]*/
    $('.js-show-filter').on('click',function(){
        $(this).toggleClass('show-filter');
        $('.panel-filter').slideToggle(400);

        if($('.js-show-search').hasClass('show-search')) {
            $('.js-show-search').removeClass('show-search');
            $('.panel-search').slideUp(400);
        }    
    });

    $('.js-show-search').on('click',function(){
        $(this).toggleClass('show-search');
        $('.panel-search').slideToggle(400);

        if($('.js-show-filter').hasClass('show-filter')) {
            $('.js-show-filter').removeClass('show-filter');
            $('.panel-filter').slideUp(400);
        }    
    });


    /*==================================================================
    [ Cart & Sidebar ]*/
    $('.js-show-cart').on('click',function(){
        $('.js-panel-cart').addClass('show-header-cart');
    });

    $('.js-hide-cart').on('click',function(){
        $('.js-panel-cart').removeClass('show-header-cart');
    });

    $('.js-show-sidebar').on('click',function(){
        $('.js-sidebar').addClass('show-sidebar');
    });

    $('.js-hide-sidebar').on('click',function(){
        $('.js-sidebar').removeClass('show-sidebar');
    });


    /*==================================================================
    [ +/- num product ]*/
    $('.btn-num-product-down').on('click', function(){
        var numProduct = Number($(this).next().val());
        if(numProduct > 0) $(this).next().val(numProduct - 1);
    });

    $('.btn-num-product-up').on('click', function(){
        var numProduct = Number($(this).prev().val());
        $(this).prev().val(numProduct + 1);
    });


    /*==================================================================
    [ Show / hide modal1 ]*/
    $('.js-hide-modal1').on('click',function(){
        $('.js-modal1').removeClass('show-modal1');
    });


    /*==================================================================
    [ Karsa Print Art - Koneksi Supabase, Filter, Pencarian & Kalkulator ]*/
    const db = window.KarsaCalc
        ? window.KarsaCalc.db
        : window.supabase.createClient(
            'https://citfcbsciqcbjyplxfef.supabase.co',
            'sb_publishable_ab9-Z2v-0mPDO4xDyVS26w_0jv6l7rX'
        );

    let semuaProduk = [];
    let kategoriAktif = '*';
    let kataKunciCari = '';

    function renderKatalog() {
        const container = document.getElementById('katalog-container');
        if (!container) return;

        const katBersih = kategoriAktif.replace('.', '').trim().toLowerCase();
        const cariBersih = kataKunciCari.trim().toLowerCase();

        const hasilFilter = semuaProduk.filter((item) => {
            // Pecah kategori berdasarkan koma (contoh: "cetak, desain" -> ["cetak", "desain"])
            const daftarKat = (item.kategori || '')
                .split(',')
                .map((k) => k.trim().toLowerCase())
                .filter((k) => k !== '');

            const cocokKategori = (katBersih === '*' || daftarKat.includes(katBersih));

            const nama = (item.nama_produk || '').toLowerCase();
            const deskripsi = (item.deskripsi || '').toLowerCase();
            const cocokCari = (cariBersih === '' || nama.includes(cariBersih) || deskripsi.includes(cariBersih));

            return cocokKategori && cocokCari;
        });

        if (hasilFilter.length === 0) {
            container.innerHTML = `
                <div class="col-12 txt-center p-tb-40">
                    <p class="stext-107 cl6">Layanan atau produk yang dicari belum tersedia.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        hasilFilter.forEach((item) => {
            const hargaFormat = Number(item.harga_mulai).toLocaleString('id-ID');
            const gambar = item.gambar_url || 'images/product-01.jpg';
            const punyaKalkulator = item.tipe_kalkulator && item.tipe_kalkulator !== 'MANUAL_WA';
            const labelTombol = punyaKalkulator ? 'Hitung & Detail' : 'Quick View';

            // Rapikan tampilan label kategori di kartu produk (misal: "CETAK • DESAIN")
            const labelKategori = (item.kategori || '')
                .split(',')
                .map((k) => k.trim())
                .filter((k) => k !== '')
                .join(' • ');

            container.innerHTML += `
                <div class="col-sm-6 col-md-4 col-lg-3 p-b-35">
                    <div class="block2">
                        <div class="block2-pic hov-img0">
                            <img src="${gambar}" alt="${item.nama_produk}">
                            <a href="#" class="block2-btn flex-c-m stext-103 cl2 bg0 bor2 hov-btn1 trans-04 js-detail-karsa" data-id="${item.id}">
                                ${labelTombol}
                            </a>
                        </div>

                        <div class="block2-txt flex-w flex-t p-t-14">
                            <div class="block2-txt-child1 flex-col-l">
                                <a href="#" class="stext-104 cl4 hov-cl1 trans-04 js-name-b2 p-b-6 js-detail-karsa" data-id="${item.id}">
                                    ${item.nama_produk}
                                </a>
                                <span class="stext-105 cl3">
                                    Mulai Rp ${hargaFormat}
                                </span>
                            </div>

                            <div class="block2-txt-child2 flex-r p-t-3">
                                <span class="stext-109 cl6" style="text-transform: uppercase;">
                                    ${labelKategori}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    async function muatKatalog() {
        const container = document.getElementById('katalog-container');
        if (!container) return;

        const { data, error } = await db
            .from('katalog_layanan')
            .select('*')
            .order('id', { ascending: true });

        if (error) {
            console.error('Gagal mengambil data:', error);
            container.innerHTML = '<div class="col-12"><p>Gagal memuat katalog layanan.</p></div>';
            return;
        }

        semuaProduk = data || [];
        renderKatalog();
    }

    // 1. Klik tombol kategori (Semua Layanan, Produk Karsa, Produk Cetak, Jasa Desain)
    $('.filter-tope-group').on('click', 'button', function () {
        $('.filter-tope-group button').removeClass('how-active1');
        $(this).addClass('how-active1');

        kategoriAktif = $(this).attr('data-filter');
        const namaTombol = $(this).text().trim();
        $('#judul-katalog').text(kategoriAktif === '*' ? 'Katalog Layanan' : namaTombol);

        renderKatalog();
    });

    // 2. Klik 3 Banner di atas untuk lompat dan menyaring kategori
    $('.js-banner-filter').on('click', function (e) {
        e.preventDefault();

        var filterValue = $(this).attr('data-target');
        var newTitle = $(this).attr('data-title');

        kategoriAktif = filterValue;
        $('#judul-katalog').text(newTitle);

        $('.filter-tope-group button').removeClass('how-active1');
        $('.filter-tope-group button[data-filter="' + filterValue + '"]').addClass('how-active1');

        renderKatalog();

        $('html, body').animate({
            scrollTop: $('#katalog').offset().top - 70
        }, 800);
    });

    // 3. Pencarian langsung saat mengetik di kotak Search
    $(document).on('input', '#input-pencarian', function () {
        kataKunciCari = $(this).val();
        renderKatalog();
    });

    // 4. Buka Pop-up Quick View + Kalkulator Produk di sebelah foto
    $(document).on('click', '.js-detail-karsa', function (e) {
        e.preventDefault();
        const idProduk = $(this).data('id');
        const produk = semuaProduk.find((p) => p.id == idProduk);
        if (!produk) return;

        const hargaFormat = Number(produk.harga_mulai).toLocaleString('id-ID');
        const gambarUtama = produk.gambar_url || 'images/product-01.jpg';

        $('.js-modal1 .js-name-detail').text(produk.nama_produk);
        $('.js-modal1 .mtext-106').text('Mulai Rp ' + hargaFormat);
        $('.js-modal1 .stext-102').text(produk.deskripsi || 'Konsultasikan kebutuhan visual Anda bersama Karsa Print Art.');

        $('#modal-gambar').attr('src', gambarUtama).attr('alt', produk.nama_produk);
        $('#modal-zoom').attr('href', gambarUtama);

        const thumbContainer = $('#modal-thumbnails');
        thumbContainer.empty();

        if (produk.galeri_url) {
            const daftarGambar = produk.galeri_url
                .split(',')
                .map((url) => url.trim())
                .filter((url) => url !== '');

            if (daftarGambar.length > 1) {
                daftarGambar.forEach((url, index) => {
                    const gayaBorder = index === 0 ? '2px solid #195EBF' : '1px solid #e6e6e6';
                    thumbContainer.append(`
                        <img src="${url}" 
                             class="item-thumb-modal pointer" 
                             style="width: 65px; height: 65px; object-fit: cover; border: ${gayaBorder}; border-radius: 4px;" 
                             alt="Preview ${index + 1}">
                    `);
                });
            }
        }

        const pesanDefaultWA = `Halo Karsa Print Art, saya tertarik dengan layanan *${produk.nama_produk}* (Mulai Rp ${hargaFormat}). Boleh diskusi lebih lanjut?`;
        const waBtn = $('#btn-wa-modal');
        waBtn.html('<i class="fa fa-whatsapp m-r-8 fs-18"></i> Diskusi via WhatsApp');
        waBtn.attr(
            'href',
            window.KarsaCalc
                ? window.KarsaCalc.buildWaUrl(pesanDefaultWA)
                : `https://wa.me/628XXXXXXXXXX?text=${encodeURIComponent(pesanDefaultWA)}`
        );

        // Pasang kalkulator khusus produk ini tepat di sebelah foto
        if (window.KarsaCalc) {
            window.KarsaCalc.render('modal-calculator-box', {
                mode: produk.tipe_kalkulator || 'MANUAL_WA',
                filterMerchKategori: produk.filter_merch_kategori || '',
                kodeVarianDefault: produk.kode_varian_default || '',
                hideInternalWa: true,
                onCalculated: function (waTextBaru) {
                    waBtn.html('<i class="fa fa-whatsapp m-r-8 fs-18"></i> Pesan Hasil Hitungan via WA');
                    waBtn.attr('href', window.KarsaCalc.buildWaUrl(waTextBaru));
                }
            });
        }

        $('.js-modal1').addClass('show-modal1');
    });

    // Ganti foto utama saat salah satu thumbnail kecil diklik
    $(document).on('click', '.item-thumb-modal', function () {
        const urlBaru = $(this).attr('src');
        $('#modal-gambar').attr('src', urlBaru);
        $('#modal-zoom').attr('href', urlBaru);

        $('.item-thumb-modal').css('border', '1px solid #e6e6e6');
        $(this).css('border', '2px solid #195EBF');
    });

    muatKatalog();

})(jQuery);
