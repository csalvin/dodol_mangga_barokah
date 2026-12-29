/**
 * Dodol Mangga Barokah — Main Application Script
 * Fitur: Load data produk dari products.json, filter kategori, pencarian aman,
 * modal detail produk interaktif, pilihan varian, kalkulasi subtotal, dan
 * generator tautan pemesanan WhatsApp.
 */

(function () {
  'use strict';

  // Fallback ringan apabila file dibuka langsung via file:// (CORS memblokir fetch)
  // Saat dijalankan di server HTTP (Live Server, Netlify, dll.), data selalu diambil
  // dari src/data/products.json sebagai sumber utama.
  const FALLBACK_DATA = {
    store: {
      name: 'Dodol Mangga Barokah',
      whatsappNumber: '6281911183484',
      whatsappDisplay: '0819-1118-3484',
      instagramHandle: '@dolemdermayu',
      address: 'H7PR+7F2, Jl. Suryanegara, Legok, Kec. Lohbener, Kabupaten Indramayu, Jawa Barat 45252',
      hours: 'Setiap hari, 08.00 – 20.00 WIB',
      shippingNote: 'Pengiriman seluruh Indonesia (JNE, J&T, SiCepat, Paxel) & pesan antar dalam kota Indramayu.',
      partnerStoresNote: 'Tersedia juga di beberapa toko oleh-oleh khas Indramayu. Hubungi WhatsApp kami untuk informasi titik penjualan terdekat.'
    },
    categories: ['Semua', 'Dodol Mangga'],
    products: [
      {
        id: 'dodol-original-200g',
        name: 'Dodol Mangga Original',
        category: 'Dodol Mangga',
        weight: '200 g',
        price: 18000,
        badge: 'Best Seller',
        badgeStyle: 'maroon',
        availability: 'Ready Stock',
        image: 'src/assets/images/dodol-1.jpeg',
        alt: 'Potongan dodol mangga original Barokah berwarna kuning keemasan di piring keramik hangat',
        images: [
          {
            src: 'src/assets/images/dodol-2.jpeg',
            alt: 'Potongan dodol mangga original Barokah berwarna kuning keemasan di piring keramik hangat',
            caption: 'Tekstur legit & lembut Dodol Mangga Original'
          },
          {
            src: 'src/assets/images/dodol-3.jpeg',
            alt: 'Tampilan atas potongan dodol mangga original bersama irisan mangga Indramayu matang segar',
            caption: 'Disajikan bersama mangga Indramayu segar'
          },
          {
            src: 'src/assets/images/dodol-1.jpeg',
            alt: 'Bahan mangga Indramayu matang dan proses memasak perlahan di kuali tradisional',
            caption: 'Bahan mangga pilihan & proses masak perlahan'
          },
          {
            src: 'src/assets/images/dodol-2.jpeg',
            alt: 'Contoh kemasan rapi oleh-oleh khas Indramayu Dodol Mangga Barokah',
            caption: 'Kemasan rapi & higienis, siap jadi oleh-oleh'
          }
        ],
        shortDesc: 'Tekstur legit dan lumer dengan aroma harum mangga Indramayu asli.',
        whyTry: 'Resep sederhana yang dijaga turun-temurun: hanya dari buah mangga matang pohon, kelapa parut segar, dan gula pasir murni. Dimasak 3 jam dengan perlahan hingga menyatu legit, harum alami, dan manisnya pas di lidah tanpa pemanis buatan.',
        ingredients: [
          {
            name: 'Buah Mangga',
            detail: 'Dipilih saat matang pohon agar manis segar dan aroma harum mangganya terasa pekat.'
          },
          {
            name: 'Kelapa Parut',
            detail: 'Segar dan gurih alami, memberi tekstur legit berserat lembut di setiap gigitan.'
          },
          {
            name: 'Gula Pasir',
            detail: 'Gula pasir murni yang mengikat sari mangga dan kelapa dengan manis yang pas.'
          }
        ],
        storage: 'Tahan hingga 3 bulan di suhu ruang sejuk dan kering (tertutup rapat). Setelah dibuka, simpan di wadah kedap udara dan habiskan dalam 7–10 hari agar tetap lembut.',
        variants: [
          { label: 'Potong Kotak (200g)', price: 18000 },
        ]
      }
    ]
  };

  // State aplikasi
  const state = {
    store: FALLBACK_DATA.store,
    categories: FALLBACK_DATA.categories,
    products: [],
    activeCategory: 'Semua',
    searchQuery: '',
    modalProduct: null,
    modalImageIndex: 0,
    selectedVariantIndex: 0,
    quantity: 1,
    lastFocusedElement: null
  };

  // Referensi elemen DOM
  const els = {
    navbar: document.getElementById('navbar'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileMenu: document.getElementById('mobileMenu'),
    menuIconOpen: document.getElementById('menuIconOpen'),
    menuIconClose: document.getElementById('menuIconClose'),
    filterBar: document.getElementById('filterBar'),
    categoryTabs: document.getElementById('categoryTabs'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    productGrid: document.getElementById('productGrid'),
    catalogSummary: document.getElementById('catalogSummary'),
    emptyState: document.getElementById('emptyState'),
    emptyStateText: document.getElementById('emptyStateText'),
    resetFilterBtn: document.getElementById('resetFilterBtn'),
    storeHours: document.getElementById('storeHours'),
    storeShipping: document.getElementById('storeShipping'),
    storeAddress: document.getElementById('storeAddress'),
    storePartners: document.getElementById('storePartners'),
    footerWaDisplay1: document.getElementById('footerWaDisplay1'),
    footerWaDisplay2: document.getElementById('footerWaDisplay2'),
    footerIgDisplay: document.getElementById('footerIgDisplay'),
    footerWaLink1: document.getElementById('footerWaLink1'),
    footerWaLink2: document.getElementById('footerWaLink2'),
    navWaBtn: document.getElementById('navWaBtn'),
    bulkWaBtn: document.getElementById('bulkWaBtn'),
    currentYear: document.getElementById('currentYear'),
    // Modal
    modal: document.getElementById('productModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalImage: document.getElementById('modalImage'),
    modalMediaWrap: document.getElementById('modalMediaWrap'),
    modalBadge: document.getElementById('modalBadge'),
    modalImageCounter: document.getElementById('modalImageCounter'),
    modalPrevBtn: document.getElementById('modalPrevBtn'),
    modalNextBtn: document.getElementById('modalNextBtn'),
    modalGalleryBar: document.getElementById('modalGalleryBar'),
    modalImageCaption: document.getElementById('modalImageCaption'),
    modalThumbnails: document.getElementById('modalThumbnails'),
    modalCategory: document.getElementById('modalCategory'),
    modalAvailability: document.getElementById('modalAvailability'),
    modalTitle: document.getElementById('modalTitle'),
    modalPrice: document.getElementById('modalPrice'),
    modalWeight: document.getElementById('modalWeight'),
    modalVariantsWrap: document.getElementById('modalVariantsWrap'),
    modalVariants: document.getElementById('modalVariants'),
    modalSubtotal: document.getElementById('modalSubtotal'),
    qtyMinusBtn: document.getElementById('qtyMinusBtn'),
    qtyPlusBtn: document.getElementById('qtyPlusBtn'),
    qtyValue: document.getElementById('qtyValue'),
    modalWhyTry: document.getElementById('modalWhyTry'),
    modalIngredients: document.getElementById('modalIngredients'),
    modalStorage: document.getElementById('modalStorage'),
    modalWaBtn: document.getElementById('modalWaBtn'),
    // Lightbox & carousel sertifikat legalitas
    certModal: document.getElementById('certModal'),
    closeCertModalBtn: document.getElementById('closeCertModalBtn'),
    certModalImage: document.getElementById('certModalImage'),
    certModalTitle: document.getElementById('certModalTitle'),
    certModalDesc: document.getElementById('certModalDesc'),
    certTrack: document.getElementById('certTrack'),
    certPrevBtn: document.getElementById('certPrevBtn'),
    certNextBtn: document.getElementById('certNextBtn'),
    certDots: document.getElementById('certDots'),
    certCounter: document.getElementById('certCounter')
  };

  // Formatter Rupiah
  const rupiahFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  });

  function formatRupiah(amount) {
    return rupiahFormatter.format(amount);
  }

  function sanitizeWaNumber(rawNumber) {
    return String(rawNumber || '').replace(/[^\d]/g, '') || '6283150668613';
  }

  function buildWhatsAppUrl(message) {
    const phone = sanitizeWaNumber(state.store.whatsappNumber);
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  }

  function getBadgeClasses(style) {
    if (style === 'maroon') {
      return 'bg-maroon text-cream-surface';
    }
    if (style === 'gold') {
      return 'bg-mango text-cream-surface';
    }
    return 'bg-cream-surface/95 text-ink border border-borderWarm';
  }

  function applyStoreInfo() {
    if (els.storeHours) els.storeHours.textContent = state.store.hours;
    if (els.storeShipping) els.storeShipping.textContent = state.store.shippingNote;
    if (els.storeAddress) els.storeAddress.textContent = state.store.address;
    if (els.storePartners && state.store.partnerStoresNote) {
      els.storePartners.textContent = state.store.partnerStoresNote;
    }
    if (els.footerWaDisplay1) els.footerWaDisplay1.textContent = 'WhatsApp: 0819-1118-3484';
    if (els.footerWaDisplay2) els.footerWaDisplay2.textContent = 'WhatsApp: 0831-5066-8613';
    if (els.footerIgDisplay) els.footerIgDisplay.textContent = state.store.instagramHandle;

    if (els.navWaBtn) {
      els.navWaBtn.href = buildWhatsAppUrl(
        'Halo ' + state.store.name + ', saya ingin bertanya tentang produk oleh-olehnya.'
      );
    }
    if (els.bulkWaBtn) {
      els.bulkWaBtn.href = buildWhatsAppUrl(
        'Halo ' + state.store.name + ', saya tertarik pesan hampers atau oleh-oleh dalam jumlah besar.'
      );
    }
    const footerMsg = encodeURIComponent(
      'Halo ' + state.store.name + ', saya ingin memesan oleh-oleh khas Indramayu.'
    );
    if (els.footerWaLink1) {
      els.footerWaLink1.href = 'https://wa.me/6281911183484?text=' + footerMsg;
    }
    if (els.footerWaLink2) {
      els.footerWaLink2.href = 'https://wa.me/6283150668613?text=' + footerMsg;
    }
    if (els.currentYear) {
      els.currentYear.textContent = String(new Date().getFullYear());
    }
  }

  // Render tab kategori filter
  function renderCategoryTabs() {
    const isSingleProduct = state.products.length <= 1;
    if (els.filterBar) {
      els.filterBar.classList.toggle('hidden', isSingleProduct);
    }
    if (isSingleProduct) return;

    els.categoryTabs.textContent = '';
    state.categories.forEach(function (category) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-tab shrink-0 rounded-full border px-4 py-2 text-xs font-semibold sm:px-5 sm:text-sm';
      btn.setAttribute('aria-pressed', category === state.activeCategory ? 'true' : 'false');

      const count = category === 'Semua'
        ? state.products.length
        : state.products.filter(function (p) { return p.category === category; }).length;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = category + ' ';

      const countSpan = document.createElement('span');
      countSpan.className = 'opacity-70 text-[11px]';
      countSpan.textContent = '(' + count + ')';

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);

      btn.addEventListener('click', function () {
        state.activeCategory = category;
        renderCategoryTabs();
        renderProducts();
      });

      els.categoryTabs.appendChild(btn);
    });
  }

  // Filter daftar produk sesuai kategori & kata kunci pencarian
  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();
    return state.products.filter(function (product) {
      const matchCategory = state.activeCategory === 'Semua' || product.category === state.activeCategory;
      const matchQuery = !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDesc.toLowerCase().includes(query);
      return matchCategory && matchQuery;
    });
  }

  // Normalisasi daftar foto produk (mendukung array "images" maupun 1 "image")
  function getProductImages(product) {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images.map(function (entry) {
        if (typeof entry === 'string') {
          return { src: entry, alt: product.alt || product.name, caption: '' };
        }
        return {
          src: entry.src || product.image,
          alt: entry.alt || product.alt || product.name,
          caption: entry.caption || ''
        };
      });
    }
    return [{
      src: product.image,
      alt: product.alt || product.name,
      caption: ''
    }];
  }

  // Dukungan geser sentuh (swipe) kiri/kanan pada galeri foto
  function attachSwipe(element, onPrev, onNext) {
    if (!element) return;
    let startX = 0;
    let startY = 0;

    element.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1) return;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    }, { passive: true });

    element.addEventListener('touchend', function (event) {
      if (!event.changedTouches || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }

  function createArrowSvg(direction) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'h-4 w-4');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', direction === 'prev' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6');
    svg.appendChild(path);
    return svg;
  }

  // Render kartu produk secara aman (tanpa innerHTML)
  function createProductCard(product, index) {
    const gallery = getProductImages(product);
    let currentImgIdx = 0;

    const article = document.createElement('article');
    article.className = 'card-warm card-enter group flex cursor-pointer flex-col overflow-hidden rounded-2xl';
    article.style.animationDelay = Math.min(index * 45, 270) + 'ms';
    article.tabIndex = 0;
    article.setAttribute('role', 'button');
    article.setAttribute('aria-label', 'Lihat detail ' + product.name);

    // Wadah gambar
    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'relative aspect-square overflow-hidden bg-cream-alt';

    const img = document.createElement('img');
    img.src = gallery[0].src;
    img.alt = gallery[0].alt;
    img.loading = 'lazy';
    img.className = 'product-img h-full w-full object-cover';
    mediaWrap.appendChild(img);

    // Badge penanda
    if (product.badge) {
      const badge = document.createElement('span');
      badge.className = 'absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm ' + getBadgeClasses(product.badgeStyle);
      badge.textContent = product.badge;
      mediaWrap.appendChild(badge);
    }

    // Status Pre-Order di sudut kanan bawah foto
    if (product.availability === 'Pre-Order') {
      const poBadge = document.createElement('span');
      poBadge.className = 'absolute bottom-3 right-3 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-cream-surface uppercase backdrop-blur-sm';
      poBadge.textContent = 'Pre-Order';
      mediaWrap.appendChild(poBadge);
    }

    // Kontrol galeri di kartu jika produk memiliki lebih dari 1 foto
    if (gallery.length > 1) {
      const counter = document.createElement('span');
      counter.className = 'absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-cream-surface backdrop-blur-sm';
      counter.textContent = '1 / ' + gallery.length;
      mediaWrap.appendChild(counter);

      const dotsWrap = document.createElement('div');
      dotsWrap.className = 'absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink/45 px-2.5 py-1.5 backdrop-blur-sm';

      const dotButtons = gallery.map(function (_, idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = idx === 0
          ? 'h-2 w-5 rounded-full bg-cream-surface transition-all'
          : 'h-2 w-2 rounded-full bg-cream-surface/55 transition-all hover:bg-cream-surface/85';
        dot.setAttribute('aria-label', 'Lihat foto ' + (idx + 1) + ' dari ' + gallery.length);
        dot.addEventListener('click', function (event) {
          event.stopPropagation();
          setCardImage(idx);
        });
        dotsWrap.appendChild(dot);
        return dot;
      });
      mediaWrap.appendChild(dotsWrap);

      function setCardImage(nextIdx) {
        currentImgIdx = (nextIdx + gallery.length) % gallery.length;
        img.src = gallery[currentImgIdx].src;
        img.alt = gallery[currentImgIdx].alt;
        counter.textContent = (currentImgIdx + 1) + ' / ' + gallery.length;
        dotButtons.forEach(function (dot, idx) {
          dot.className = idx === currentImgIdx
            ? 'h-2 w-5 rounded-full bg-cream-surface transition-all'
            : 'h-2 w-2 rounded-full bg-cream-surface/55 transition-all hover:bg-cream-surface/85';
        });
      }

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-borderWarm/80 bg-cream-surface/90 text-ink shadow-sm backdrop-blur-sm transition hover:border-maroon hover:bg-cream-surface hover:text-maroon';
      prevBtn.setAttribute('aria-label', 'Foto sebelumnya');
      prevBtn.appendChild(createArrowSvg('prev'));
      prevBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setCardImage(currentImgIdx - 1);
      });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-borderWarm/80 bg-cream-surface/90 text-ink shadow-sm backdrop-blur-sm transition hover:border-maroon hover:bg-cream-surface hover:text-maroon';
      nextBtn.setAttribute('aria-label', 'Foto berikutnya');
      nextBtn.appendChild(createArrowSvg('next'));
      nextBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setCardImage(currentImgIdx + 1);
      });

      mediaWrap.appendChild(prevBtn);
      mediaWrap.appendChild(nextBtn);

      attachSwipe(
        mediaWrap,
        function () { setCardImage(currentImgIdx - 1); },
        function () { setCardImage(currentImgIdx + 1); }
      );
    }

    // Isi kartu
    const body = document.createElement('div');
    body.className = 'flex flex-1 flex-col p-4 sm:p-5';

    const meta = document.createElement('div');
    meta.className = 'flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-mango uppercase';
    const catSpan = document.createElement('span');
    catSpan.textContent = product.category;
    const weightSpan = document.createElement('span');
    weightSpan.className = 'text-ink-muted font-medium normal-case tracking-normal';
    weightSpan.textContent = product.weight;
    meta.appendChild(catSpan);
    meta.appendChild(weightSpan);

    const title = document.createElement('h3');
    title.className = 'mt-1.5 font-serif text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-maroon';
    title.textContent = product.name;

    const desc = document.createElement('p');
    desc.className = 'mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-[13px]';
    desc.textContent = product.shortDesc;

    const footer = document.createElement('div');
    footer.className = 'mt-auto flex items-center justify-between gap-2 pt-4';

    const price = document.createElement('span');
    price.className = 'price-pill text-base font-bold';
    price.textContent = formatRupiah(product.price);

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'inline-flex items-center gap-1 rounded-full border border-maroon/25 bg-maroon/5 px-3.5 py-1.5 text-xs font-semibold text-maroon transition group-hover:border-maroon group-hover:bg-maroon group-hover:text-cream-surface';
    detailBtn.textContent = 'Lihat Detail';
    detailBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      openModal(product, detailBtn, currentImgIdx);
    });

    footer.appendChild(price);
    footer.appendChild(detailBtn);

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(desc);

    // Helper aman membuat elemen poin komposisi (mendukung string & objek { name, detail })
    function createIngredientItem(item, index, compact) {
      const li = document.createElement('li');
      const isObj = item && typeof item === 'object';
      const name = isObj ? String(item.name || '') : String(item || '');
      const detail = isObj ? String(item.detail || '') : '';

      const badges = [
        'bg-[#E59A1B]/20 text-[#6E4306]',
        'bg-[#2E6F40]/12 text-[#2E6F40] border border-[#2E6F40]/25',
        'bg-maroon/10 text-maroon'
      ];

      li.className = compact
        ? 'flex items-start gap-2.5 rounded-lg bg-cream-surface/90 px-2.5 py-2 border border-borderWarm/60'
        : 'flex items-start gap-3 rounded-xl bg-cream-alt/55 px-3.5 py-2.5 border border-borderWarm/80';

      const dot = document.createElement('span');
      dot.className = 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ' + badges[index % badges.length];
      dot.textContent = String(index + 1);
      li.appendChild(dot);

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';

      const titleEl = document.createElement('p');
      titleEl.className = compact ? 'text-xs font-bold text-ink leading-tight' : 'text-xs font-bold text-ink sm:text-[13px]';
      titleEl.textContent = name;
      textWrap.appendChild(titleEl);

      if (detail) {
        const descEl = document.createElement('p');
        descEl.className = compact ? 'mt-0.5 text-[11px] leading-snug text-ink-muted' : 'mt-0.5 text-xs leading-relaxed text-ink-muted';
        descEl.textContent = detail;
        textWrap.appendChild(descEl);
      }

      li.appendChild(textWrap);
      return li;
    }

    // Tampilkan daftar komposisi utama langsung di kartu katalog
    if (Array.isArray(product.ingredients) && product.ingredients.length > 0) {
      const compWrap = document.createElement('div');
      compWrap.className = 'mt-3.5 rounded-xl border border-borderWarm/80 bg-cream-alt/45 p-3';

      const compHeader = document.createElement('div');
      compHeader.className = 'flex items-center justify-between gap-2';

      const compLabel = document.createElement('p');
      compLabel.className = 'text-[10px] font-semibold tracking-[0.12em] text-ink uppercase';
      compLabel.textContent = 'Komposisi Utama';

      const compCount = document.createElement('span');
      compCount.className = 'rounded-full bg-mango/15 px-2 py-0.5 text-[10px] font-semibold text-maroon';
      compCount.textContent = product.ingredients.length + ' bahan alami';

      compHeader.appendChild(compLabel);
      compHeader.appendChild(compCount);

      const compList = document.createElement('ul');
      compList.className = 'mt-2 space-y-1.5';

      product.ingredients.forEach(function (item, idx) {
        compList.appendChild(createIngredientItem(item, idx, true));
      });

      compWrap.appendChild(compHeader);
      compWrap.appendChild(compList);
      body.appendChild(compWrap);
    }

    body.appendChild(footer);

    article.appendChild(mediaWrap);
    article.appendChild(body);

    article.addEventListener('click', function () {
      openModal(product, article, currentImgIdx);
    });
    article.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(product, article, currentImgIdx);
      }
    });

    return article;
  }

  function renderProducts() {
    const filtered = getFilteredProducts();
    const isSingleCatalog = state.products.length <= 1;
    els.productGrid.textContent = '';

    // Pusatkan kartu bila katalog hanya berisi 1 produk agar tampilan tetap seimbang
    els.productGrid.className = isSingleCatalog
      ? 'mt-8 mx-auto grid max-w-md grid-cols-1 gap-5'
      : 'mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

    // Perbarui ringkasan jumlah produk secara aman
    if (state.searchQuery.trim()) {
      els.catalogSummary.textContent =
        'Menampilkan ' + filtered.length + ' hasil untuk "' + state.searchQuery.trim() + '"';
    } else if (isSingleCatalog) {
      els.catalogSummary.textContent = '1 produk unggulan tersedia';
    } else if (state.activeCategory === 'Semua') {
      els.catalogSummary.textContent = 'Menampilkan semua ' + filtered.length + ' produk';
    } else {
      els.catalogSummary.textContent =
        filtered.length + ' produk dalam ' + state.activeCategory;
    }

    if (filtered.length === 0) {
      els.emptyState.classList.remove('hidden');
      els.emptyStateText.textContent = state.searchQuery.trim()
        ? 'Tidak ada produk yang cocok dengan kata kunci "' + state.searchQuery.trim() + '". Coba kata kunci lain atau pilih kategori Semua.'
        : 'Belum ada produk di kategori ini.';
      return;
    }

    els.emptyState.classList.add('hidden');
    const fragment = document.createDocumentFragment();
    filtered.forEach(function (product, idx) {
      fragment.appendChild(createProductCard(product, idx));
    });
    els.productGrid.appendChild(fragment);
  }

  // Update harga, subtotal, dan link WhatsApp di modal
  function updateModalPricing() {
    const product = state.modalProduct;
    if (!product) return;

    const variants = Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : [{ label: product.weight, price: product.price }];

    const activeVariant = variants[state.selectedVariantIndex] || variants[0];
    const unitPrice = activeVariant.price;
    const subtotal = unitPrice * state.quantity;

    els.modalPrice.textContent = formatRupiah(unitPrice);
    els.modalWeight.textContent = activeVariant.label !== product.weight
      ? '· ' + activeVariant.label
      : '· Berat bersih ' + product.weight;
    els.qtyValue.textContent = String(state.quantity);
    els.modalSubtotal.textContent = 'Subtotal: ' + formatRupiah(subtotal);
    els.qtyMinusBtn.disabled = state.quantity <= 1;
    els.qtyMinusBtn.classList.toggle('opacity-40', state.quantity <= 1);

    const statusNote = product.availability === 'Pre-Order' ? ' (Pre-Order)' : '';
    const message = [
      'Halo ' + state.store.name + ',',
      'Saya ingin memesan:',
      '',
      '• Produk: ' + product.name + statusNote,
      '• Varian: ' + activeVariant.label,
      '• Harga satuan: ' + formatRupiah(unitPrice),
      '• Jumlah: ' + state.quantity + ' pcs',
      '• Estimasi total: ' + formatRupiah(subtotal),
      '',
      'Mohon informasi ketersediaan stok dan ongkos kirim ya. Terima kasih!'
    ].join('\n');

    els.modalWaBtn.href = buildWhatsAppUrl(message);
  }

  function renderModalVariants(product) {
    els.modalVariants.textContent = '';
    const variants = Array.isArray(product.variants) ? product.variants : [];

    if (variants.length <= 1) {
      els.modalVariantsWrap.classList.add('hidden');
      return;
    }

    els.modalVariantsWrap.classList.remove('hidden');
    variants.forEach(function (variant, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = idx === state.selectedVariantIndex;
      btn.className = isSelected
        ? 'rounded-full border border-maroon bg-maroon px-3.5 py-1.5 text-xs font-semibold text-cream-surface transition'
        : 'rounded-full border border-borderWarm bg-cream px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-maroon hover:text-maroon';
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.textContent = variant.label;

      btn.addEventListener('click', function () {
        state.selectedVariantIndex = idx;
        renderModalVariants(product);
        updateModalPricing();
      });

      els.modalVariants.appendChild(btn);
    });
  }

  // Render galeri foto & thumbnail di dalam modal detail produk
  function renderModalGallery() {
    const product = state.modalProduct;
    if (!product) return;

    const gallery = getProductImages(product);
    state.modalImageIndex = (state.modalImageIndex + gallery.length) % gallery.length;
    const current = gallery[state.modalImageIndex];

    els.modalImage.src = current.src;
    els.modalImage.alt = current.alt;

    const hasMultiple = gallery.length > 1;
    if (els.modalPrevBtn) els.modalPrevBtn.classList.toggle('hidden', !hasMultiple);
    if (els.modalNextBtn) els.modalNextBtn.classList.toggle('hidden', !hasMultiple);
    if (els.modalImageCounter) {
      els.modalImageCounter.classList.toggle('hidden', !hasMultiple);
      els.modalImageCounter.textContent = (state.modalImageIndex + 1) + ' / ' + gallery.length;
    }

    if (els.modalGalleryBar && els.modalThumbnails) {
      els.modalGalleryBar.classList.toggle('hidden', !hasMultiple && !current.caption);
      if (els.modalImageCaption) {
        els.modalImageCaption.textContent = current.caption || '';
        els.modalImageCaption.classList.toggle('hidden', !current.caption);
      }

      els.modalThumbnails.textContent = '';
      if (hasMultiple) {
        gallery.forEach(function (item, idx) {
          const thumbBtn = document.createElement('button');
          thumbBtn.type = 'button';
          const isActive = idx === state.modalImageIndex;
          thumbBtn.className = isActive
            ? 'h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-maroon shadow-sm transition'
            : 'h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-borderWarm opacity-65 transition hover:opacity-100 hover:border-maroon/60';
          thumbBtn.setAttribute('aria-label', 'Tampilkan foto ' + (idx + 1));
          thumbBtn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

          const thumbImg = document.createElement('img');
          thumbImg.src = item.src;
          thumbImg.alt = item.alt;
          thumbImg.className = 'h-full w-full object-cover';
          thumbBtn.appendChild(thumbImg);

          thumbBtn.addEventListener('click', function () {
            state.modalImageIndex = idx;
            renderModalGallery();
          });

          els.modalThumbnails.appendChild(thumbBtn);
        });
      }
    }
  }

  function stepModalImage(delta) {
    if (!state.modalProduct) return;
    const gallery = getProductImages(state.modalProduct);
    if (gallery.length <= 1) return;
    state.modalImageIndex = (state.modalImageIndex + delta + gallery.length) % gallery.length;
    renderModalGallery();
  }

  function openModal(product, triggerEl, initialImageIndex) {
    state.modalProduct = product;
    state.modalImageIndex = Number.isInteger(initialImageIndex) ? initialImageIndex : 0;
    state.selectedVariantIndex = 0;
    state.quantity = 1;
    state.lastFocusedElement = triggerEl || document.activeElement;

    renderModalGallery();

    if (product.badge) {
      els.modalBadge.textContent = product.badge;
      els.modalBadge.className = 'absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm ' + getBadgeClasses(product.badgeStyle);
    } else {
      els.modalBadge.classList.add('hidden');
    }

    els.modalCategory.textContent = product.category;

    const isReady = product.availability === 'Ready Stock';
    els.modalAvailability.className = isReady
      ? 'inline-flex items-center gap-1.5 rounded-full bg-[#2E6F40]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E6F40] border border-[#2E6F40]/25'
      : 'inline-flex items-center gap-1.5 rounded-full bg-[#E59A1B]/18 px-2.5 py-0.5 text-[11px] font-semibold text-[#6E4306] border border-[#E59A1B]/35';
    els.modalAvailability.textContent = product.availability;

    els.modalTitle.textContent = product.name;
    els.modalWhyTry.textContent = product.whyTry;
    els.modalStorage.textContent = product.storage;

    // Render komposisi secara aman (mendukung string & objek { name, detail })
    els.modalIngredients.textContent = '';
    const modalIngBadges = [
      'bg-[#E59A1B]/20 text-[#6E4306]',
      'bg-[#2E6F40]/12 text-[#2E6F40] border border-[#2E6F40]/25',
      'bg-maroon/10 text-maroon'
    ];
    (product.ingredients || []).forEach(function (item, idx) {
      const li = document.createElement('li');
      const isObj = item && typeof item === 'object';
      const name = isObj ? String(item.name || '') : String(item || '');
      const detail = isObj ? String(item.detail || '') : '';

      li.className = 'flex items-start gap-3 rounded-xl border border-borderWarm/80 bg-cream-alt/55 px-3.5 py-2.5';

      const dot = document.createElement('span');
      dot.className = 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ' + modalIngBadges[idx % modalIngBadges.length];
      dot.textContent = String(idx + 1);
      li.appendChild(dot);

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';

      const titleEl = document.createElement('p');
      titleEl.className = 'text-xs font-bold text-ink sm:text-[13px]';
      titleEl.textContent = name;
      textWrap.appendChild(titleEl);

      if (detail) {
        const descEl = document.createElement('p');
        descEl.className = 'mt-0.5 text-xs leading-relaxed text-ink-muted';
        descEl.textContent = detail;
        textWrap.appendChild(descEl);
      }

      li.appendChild(textWrap);
      els.modalIngredients.appendChild(li);
    });

    renderModalVariants(product);
    updateModalPricing();

    els.modal.classList.add('is-open');
    els.modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Pindahkan fokus ke tombol tutup modal untuk aksesibilitas
    window.setTimeout(function () {
      els.closeModalBtn.focus();
    }, 60);
  }

  function closeModal() {
    if (!els.modal.classList.contains('is-open')) return;
    els.modal.classList.remove('is-open');
    els.modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  // Lightbox pratinjau foto sertifikat legalitas
  let lastCertTrigger = null;

  function openCertModal(triggerEl) {
    if (!els.certModal) return;
    lastCertTrigger = triggerEl || document.activeElement;
    const title = triggerEl.getAttribute('data-cert-title') || '';
    const desc = triggerEl.getAttribute('data-cert-desc') || '';
    const imgSrc = triggerEl.getAttribute('data-cert-img') || '';

    els.certModalImage.src = imgSrc;
    els.certModalImage.alt = title ? 'Foto ' + title : 'Foto sertifikat legalitas';
    els.certModalTitle.textContent = title;
    els.certModalDesc.textContent = desc;

    els.certModal.classList.add('is-open');
    els.certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.setTimeout(function () {
      if (els.closeCertModalBtn) els.closeCertModalBtn.focus();
    }, 60);
  }

  function closeCertModal() {
    if (!els.certModal || !els.certModal.classList.contains('is-open')) return;
    els.certModal.classList.remove('is-open');
    els.certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastCertTrigger && typeof lastCertTrigger.focus === 'function') {
      lastCertTrigger.focus();
    }
  }

  // Carousel horizontal sertifikat legalitas (scroll-snap, tombol, dots, drag mouse)
  function initCertCarousel() {
    const track = els.certTrack;
    if (!track) return;

    const cards = Array.prototype.slice.call(track.querySelectorAll('.cert-card'));
    if (cards.length === 0) return;

    let rafId = 0;
    let isPointerDown = false;
    let isDragging = false;
    let suppressClick = false;
    let activePointerId = null;
    let startX = 0;
    let startScrollLeft = 0;
    const dragThreshold = 6;

    function getGapPx() {
      const style = window.getComputedStyle(track);
      const raw = parseFloat(style.columnGap || style.gap || '20');
      return Number.isFinite(raw) ? raw : 20;
    }

    function getStepMetrics() {
      const cardRect = cards[0].getBoundingClientRect();
      const gap = getGapPx();
      const itemWidth = Math.max(1, cardRect.width + gap);
      const visibleCount = Math.max(1, Math.round((track.clientWidth + gap) / itemWidth));
      const pageCount = Math.max(1, Math.ceil(cards.length / visibleCount));
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const pageStep = visibleCount * itemWidth;
      return { itemWidth: itemWidth, visibleCount: visibleCount, pageCount: pageCount, maxScroll: maxScroll, pageStep: pageStep };
    }

    function getCurrentPage(metrics) {
      if (metrics.maxScroll <= 2) return 0;
      if (track.scrollLeft >= metrics.maxScroll - 4) return metrics.pageCount - 1;
      return Math.min(metrics.pageCount - 1, Math.max(0, Math.round(track.scrollLeft / metrics.pageStep)));
    }

    function renderDots(metrics, activePage) {
      if (!els.certDots) return;
      if (els.certDots.children.length !== metrics.pageCount) {
        els.certDots.textContent = '';
        for (let i = 0; i < metrics.pageCount; i++) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', 'Geser ke halaman sertifikat ' + (i + 1) + ' dari ' + metrics.pageCount);
          dot.addEventListener('click', function () {
            const latest = getStepMetrics();
            const target = i === latest.pageCount - 1
              ? latest.maxScroll
              : Math.min(latest.maxScroll, Math.round(i * latest.pageStep));
            track.scrollTo({ left: target, behavior: 'smooth' });
          });
          els.certDots.appendChild(dot);
        }
      }

      Array.prototype.forEach.call(els.certDots.children, function (dot, idx) {
        const isActive = idx === activePage;
        dot.className = isActive
          ? 'h-2.5 w-6 rounded-full bg-maroon ring-2 ring-[#E59A1B]/45 transition-all duration-200'
          : 'h-2.5 w-2.5 rounded-full bg-borderWarm transition-all duration-200 hover:bg-[#E59A1B]';
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    function updateControls() {
      const metrics = getStepMetrics();
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= metrics.maxScroll - 2;

      if (els.certPrevBtn) els.certPrevBtn.disabled = atStart;
      if (els.certNextBtn) els.certNextBtn.disabled = atEnd;

      const activePage = getCurrentPage(metrics);
      renderDots(metrics, activePage);

      if (els.certCounter) {
        const firstIdx = Math.min(cards.length, Math.max(1, Math.round(track.scrollLeft / metrics.itemWidth) + 1));
        const lastIdx = Math.min(cards.length, firstIdx + metrics.visibleCount - 1);
        els.certCounter.textContent = firstIdx === lastIdx
          ? firstIdx + ' / ' + cards.length
          : firstIdx + '–' + lastIdx + ' dari ' + cards.length;
      }
    }

    function scheduleUpdate() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = 0;
        updateControls();
      });
    }

    function slideByPage(direction) {
      const metrics = getStepMetrics();
      const target = Math.max(0, Math.min(metrics.maxScroll, track.scrollLeft + direction * metrics.pageStep));
      track.scrollTo({ left: target, behavior: 'smooth' });
    }

    if (els.certPrevBtn) {
      els.certPrevBtn.addEventListener('click', function () {
        slideByPage(-1);
      });
    }
    if (els.certNextBtn) {
      els.certNextBtn.addEventListener('click', function () {
        slideByPage(1);
      });
    }

    track.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        slideByPage(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        slideByPage(1);
      }
    });

    // Drag-to-scroll mouse dengan pointer events
    function endDrag() {
      if (!isPointerDown) return;
      if (activePointerId !== null && typeof track.releasePointerCapture === 'function') {
        try {
          if (track.hasPointerCapture(activePointerId)) {
            track.releasePointerCapture(activePointerId);
          }
        } catch (err) {
          // Abaikan bila pointer sudah dilepas browser
        }
      }
      isPointerDown = false;
      activePointerId = null;

      if (isDragging) {
        isDragging = false;
        suppressClick = true;
        track.classList.remove('is-dragging');
        window.setTimeout(function () {
          suppressClick = false;
        }, 120);
      }
    }

    track.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      isPointerDown = true;
      isDragging = false;
      suppressClick = false;
      activePointerId = event.pointerId;
      startX = event.clientX;
      startScrollLeft = track.scrollLeft;
    });

    track.addEventListener('pointermove', function (event) {
      if (!isPointerDown || event.pointerType !== 'mouse') return;
      const dx = event.clientX - startX;
      if (!isDragging && Math.abs(dx) > dragThreshold) {
        isDragging = true;
        track.classList.add('is-dragging');
        if (typeof track.setPointerCapture === 'function') {
          try {
            track.setPointerCapture(event.pointerId);
          } catch (err) {
            // Lanjutkan drag tanpa pointer capture jika tidak didukung
          }
        }
      }
      if (isDragging) {
        event.preventDefault();
        track.scrollLeft = startScrollLeft - dx;
      }
    });

    track.addEventListener('dragstart', function (event) {
      event.preventDefault();
    });

    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('pointerleave', endDrag);

    // Cegah klik palsu pada tombol "Perbesar" setelah drag mouse
    track.addEventListener('click', function (event) {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
      }
    }, true);

    updateControls();
  }

  // Drawer menu mobile
  function setMobileMenuOpen(open) {
    els.mobileMenu.classList.toggle('hidden', !open);
    els.menuIconOpen.classList.toggle('hidden', open);
    els.menuIconClose.classList.toggle('hidden', !open);
    els.mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  // Inisialisasi animasi scroll reveal
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  }

  // Event listeners
  function bindEvents() {
    // Scroll state pada navbar
    function handleScroll() {
      els.navbar.classList.toggle('navbar-scrolled', window.scrollY > 18);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Toggle menu mobile
    els.mobileMenuBtn.addEventListener('click', function () {
      const isClosed = els.mobileMenu.classList.contains('hidden');
      setMobileMenuOpen(isClosed);
    });

    document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    // Pencarian live
    els.searchInput.addEventListener('input', function (event) {
      state.searchQuery = event.target.value;
      els.clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      renderProducts();
    });

    els.clearSearchBtn.addEventListener('click', function () {
      state.searchQuery = '';
      els.searchInput.value = '';
      els.clearSearchBtn.classList.add('hidden');
      els.searchInput.focus();
      renderProducts();
    });

    els.resetFilterBtn.addEventListener('click', function () {
      state.activeCategory = 'Semua';
      state.searchQuery = '';
      els.searchInput.value = '';
      els.clearSearchBtn.classList.add('hidden');
      renderCategoryTabs();
      renderProducts();
    });

    // Kontrol modal
    els.closeModalBtn.addEventListener('click', closeModal);
    els.modal.addEventListener('click', function (event) {
      if (event.target === els.modal) closeModal();
    });

    if (els.modalPrevBtn) {
      els.modalPrevBtn.addEventListener('click', function () { stepModalImage(-1); });
    }
    if (els.modalNextBtn) {
      els.modalNextBtn.addEventListener('click', function () { stepModalImage(1); });
    }
    attachSwipe(
      els.modalMediaWrap,
      function () { stepModalImage(-1); },
      function () { stepModalImage(1); }
    );

    // Kontrol modal sertifikat legalitas
    document.querySelectorAll('.cert-card-trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openCertModal(btn);
      });
    });

    if (els.closeCertModalBtn) {
      els.closeCertModalBtn.addEventListener('click', closeCertModal);
    }

    if (els.certModal) {
      els.certModal.addEventListener('click', function (event) {
        if (event.target === els.certModal) closeCertModal();
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (els.certModal && els.certModal.classList.contains('is-open')) {
          closeCertModal();
        } else if (els.modal.classList.contains('is-open')) {
          closeModal();
        } else if (!els.mobileMenu.classList.contains('hidden')) {
          setMobileMenuOpen(false);
        }
      } else if (els.modal.classList.contains('is-open')) {
        if (event.key === 'ArrowLeft') stepModalImage(-1);
        else if (event.key === 'ArrowRight') stepModalImage(1);
      }
    });

    els.qtyMinusBtn.addEventListener('click', function () {
      if (state.quantity > 1) {
        state.quantity -= 1;
        updateModalPricing();
      }
    });

    els.qtyPlusBtn.addEventListener('click', function () {
      if (state.quantity < 99) {
        state.quantity += 1;
        updateModalPricing();
      }
    });
  }

  // Muat data katalog dari src/data/products.json
  async function loadCatalog() {
    try {
      const response = await fetch('src/data/products.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      const data = await response.json();
      if (!data || !Array.isArray(data.products)) {
        throw new Error('Format JSON tidak valid');
      }
      state.store = Object.assign({}, FALLBACK_DATA.store, data.store || {});
      state.categories = Array.isArray(data.categories) && data.categories.length > 0
        ? data.categories
        : FALLBACK_DATA.categories;
      state.products = data.products;
    } catch (err) {
      // Gunakan fallback lokal saat dibuka langsung tanpa server HTTP
      console.warn('Memakai data fallback karena src/data/products.json tidak dapat diakses:', err.message);
      state.store = FALLBACK_DATA.store;
      state.categories = FALLBACK_DATA.categories;
      state.products = FALLBACK_DATA.products;
    }

    applyStoreInfo();
    renderCategoryTabs();
    renderProducts();
  }

  // Boot
  bindEvents();
  initCertCarousel();
  initScrollReveal();
  loadCatalog();
})();
