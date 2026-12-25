/* =========================
   DATA PRODUK KOPIKITA
========================= */
const products = [
    { id: 1, name: "Espresso", category: "Espresso", description: "Kopi pekat dengan karakter rasa kuat.", price: 18000, rating: 4.8, image: "images/espresso.png", variants: ["Single", "Double"], bestSeller: true },
    { id: 2, name: "Americano", category: "Espresso", description: "Espresso dengan tambahan air hangat atau dingin.", price: 20000, rating: 4.7, image: "images/americano.png", variants: ["Hot", "Iced"], bestSeller: true },
    { id: 3, name: "Kopi Susu Gula Aren", category: "Susu", description: "Perpaduan kopi, susu creamy, dan gula aren.", price: 24000, promoPrice: 19200, rating: 4.9, image: "images/kopi-susu-gula-aren.png", variants: ["Regular", "Large"], bestSeller: true },
    { id: 4, name: "Cappuccino", category: "Susu", description: "Espresso, susu, dan foam yang lembut.", price: 26000, promoPrice: 20800, rating: 4.8, image: "images/cappuccino.png", variants: ["Hot", "Iced"], bestSeller: true },
    { id: 5, name: "Matcha Latte", category: "Non-Kopi", description: "Minuman matcha dengan susu creamy.", price: 25000, promoPrice: 20000, rating: 4.7, image: "images/matcha-latte.png", variants: ["Hot", "Iced"], bestSeller: true },
    { id: 6, name: "Cokelat", category: "Non-Kopi", description: "Minuman cokelat manis dan lembut.", price: 23000, rating: 4.6, image: "images/cokelat.png", variants: ["Hot", "Iced"], bestSeller: false }
];

const heroSlides = [
    {
        title: 'Kopi Premium<br><span>Untuk Hari Lebih Baik</span>',
        subtitle: "Rasa Pekat. Aroma Segar. Disangrai baru saat pesanan masuk.",
        image: "images/cappuccino.png",
        alt: "Cappuccino KopiKita"
    },
    {
        title: 'Segarnya Es Kopi<br><span>Teman Fokus Harian</span>',
        subtitle: "Americano dan Kopi Susu Gula Aren diracik langsung untuk menemani aktivitasmu.",
        image: "images/americano.png",
        alt: "Americano KopiKita"
    },
    {
        title: 'Menu Best Seller<br><span>Favorit Pelanggan</span>',
        subtitle: "Nikmati racikan terlaris KopiKita yang diracik segar setiap hari.",
        image: "images/kopi-susu-gula-aren.png",
        alt: "Kopi Susu Gula Aren KopiKita"
    }
];

/* =========================
   STATE & ELEMEN
========================= */
let selectedCategory = "Semua";
let cart = [];
const liked = new Set();
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const productGrid = document.getElementById("productGrid");
const bestSellerGrid = document.getElementById("bestSellerGrid");
const searchInput = document.getElementById("searchInput");
const resultInfo = document.getElementById("resultInfo");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
const allCategoriesBtn = document.getElementById("allCategoriesBtn");
const categoryDropdown = document.getElementById("categoryDropdown");

const cartIconSvg = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="9" cy="20" r="1.5"/>
        <circle cx="18" cy="20" r="1.5"/>
        <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6"/>
    </svg>
`;

/* =========================
   FORMAT RUPIAH
========================= */
function rupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

/* =========================
   HERO SLIDER (AUTO 6 DETIK)
========================= */
let currentHeroSlide = 0;
let heroSlideTimer;

function triggerHeroAnim(element) {
    element.classList.remove("hero-slide-anim");
    void element.offsetWidth;
    element.classList.add("hero-slide-anim");
}

function setHeroSlide(index, animate = true) {
    const slide = heroSlides[index];
    if (!slide) return;

    currentHeroSlide = index;

    const titleEl = document.getElementById("heroTitle");
    const subtitleEl = document.getElementById("heroSubtitle");
    const imgEl = document.getElementById("heroImage");

    titleEl.innerHTML = slide.title;
    subtitleEl.textContent = slide.subtitle;
    imgEl.src = slide.image;
    imgEl.alt = slide.alt;

    if (animate && !reduceMotion) {
        triggerHeroAnim(titleEl);
        triggerHeroAnim(subtitleEl);
        triggerHeroAnim(imgEl);
    }

    document.querySelectorAll("#heroDots .dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
    });
}

function startHeroAutoSlide() {
    clearInterval(heroSlideTimer);
    heroSlideTimer = setInterval(() => {
        const nextIndex = (currentHeroSlide + 1) % heroSlides.length;
        setHeroSlide(nextIndex, true);
    }, 6000);
}

document.getElementById("heroDots").addEventListener("click", event => {
    const dot = event.target.closest("[data-slide]");
    if (!dot) return;
    setHeroSlide(Number(dot.dataset.slide), true);
    startHeroAutoSlide();
});

/* =========================
   FILTER KATEGORI
========================= */
function selectCategory(category, scrollToCatalog = false) {
    selectedCategory = category;

    document.querySelectorAll("#categoryFilters .category-card[data-category]").forEach(el => {
        el.classList.toggle("active", el.dataset.category === category);
    });

    renderProducts(true);

    if (scrollToCatalog) {
        const target = document.getElementById("katalog");
        const headerHeight = document.querySelector(".site-header").offsetHeight;
        const y = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
        slowScrollTo(Math.max(0, y), 700);
    }
}

/* =========================
   MENAMPILKAN PRODUK
========================= */
function renderProducts(animate = false) {
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = products.filter(p => {
        const matchCategory =
            selectedCategory === "Semua" ||
            (selectedCategory === "Favorit" ? liked.has(p.id) : p.category === selectedCategory);
        const matchKeyword =
            p.name.toLowerCase().includes(keyword) ||
            p.description.toLowerCase().includes(keyword) ||
            p.category.toLowerCase().includes(keyword);
        return matchCategory && matchKeyword;
    });

    productGrid.classList.remove("slide-in");
    if (animate) {
        void productGrid.offsetWidth;
        productGrid.classList.add("slide-in");
    }

    const label = selectedCategory === "Semua" ? "semua kategori" : `kategori ${selectedCategory}`;
    resultInfo.textContent = `Menampilkan ${filtered.length} dari ${products.length} menu (${label}).`;

    if (filtered.length === 0) {
        const emptyText = selectedCategory === "Favorit"
            ? "Belum ada menu yang disimpan ke favorit. Klik ikon hati pada menu pilihan Anda."
            : "Menu yang Anda cari tidak ditemukan. Coba kata kunci lain.";
        productGrid.innerHTML = `<p class="empty-cart" style="grid-column:1/-1">${emptyText}</p>`;
        return;
    }

    productGrid.innerHTML = filtered.map(p => `
        <article class="product-card">
            <div class="product-art">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
                <button class="heart ${liked.has(p.id) ? "liked" : ""}" data-like="${p.id}" type="button" aria-label="Simpan ke favorit">
                    ${liked.has(p.id) ? "♥" : "♡"}
                </button>
            </div>
            <div class="product-body">
                <h3>${p.name}</h3>
                <div class="rating-row">
                    <span class="stars">★★★★★</span>
                    <span>(${p.rating})</span>
                </div>
                <p class="description">${p.description}</p>

                <div class="price-variant-row">
                    <span class="price">${rupiah(p.price)}</span>
                    <label for="variant-${p.id}" class="sr-only">Pilih varian</label>
                    <select id="variant-${p.id}">
                        ${p.variants.map(v => `<option value="${v}">${v}</option>`).join("")}
                    </select>
                </div>

                <button class="add-button" data-add="${p.id}" type="button">
                    ${cartIconSvg}
                    <span>Tambah ke Keranjang</span>
                </button>
            </div>
        </article>
    `).join("");
}

/* =========================
   MENAMPILKAN BEST SELLER
========================= */
function renderBestSellers() {
    const items = products.filter(p => p.bestSeller);

    bestSellerGrid.innerHTML = items.map(p => {
        const displayPrice = p.promoPrice ? p.promoPrice : p.price;
        const oldPrice = p.promoPrice ? `<s>${rupiah(p.price)}</s>` : "";
        return `
            <article class="bs-card">
                <div class="bs-art">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <h3>${p.name}</h3>
                <div class="bs-price">${rupiah(displayPrice)}${oldPrice}</div>
                <div class="rating-row">
                    <span class="stars">★★★★★</span>
                    <span>(${p.rating})</span>
                </div>
                <button type="button" class="bs-quick-btn" data-quick-add="${p.id}">+ Keranjang</button>
            </article>
        `;
    }).join("");
}

/* =========================
   NOTIFIKASI
========================= */
let toastTimer;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

/* =========================
   KERANJANG & FAVORIT
========================= */
function addToCart(productId, customVariant = null, usePromoPrice = false) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const variantElement = document.getElementById(`variant-${productId}`);
    const variant = customVariant || (variantElement ? variantElement.value : product.variants[0]);
    const unitPrice = usePromoPrice && product.promoPrice ? product.promoPrice : product.price;
    const key = `${productId}-${variant}-${unitPrice}`;
    const existing = cart.find(item => item.key === key);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ key, productId, name: product.name, variant, price: unitPrice, quantity: 1 });
    }

    renderCart();
    showToast(`${product.name} (${variant}) ditambahkan ke keranjang.`);
}

function changeQuantity(key, delta) {
    const item = cart.find(entry => entry.key === key);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(entry => entry.key !== key);

    renderCart();
}

function renderCart() {
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    document.getElementById("cartCount").textContent = totalQuantity;
    document.getElementById("cartTotal").textContent = rupiah(totalPrice);
    document.getElementById("checkoutButton").disabled = cart.length === 0;

    const cartItems = document.getElementById("cartItems");

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-cart">Keranjang masih kosong. Silakan pilih menu favorit Anda.</p>`;
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-line">
            <div>
                <h3>${item.name}</h3>
                <small>${item.variant} · ${rupiah(item.price)} / item</small>
            </div>
            <div class="qty-control">
                <button type="button" data-qty="${item.key}" data-delta="-1" aria-label="Kurangi jumlah">−</button>
                <strong>${item.quantity}</strong>
                <button type="button" data-qty="${item.key}" data-delta="1" aria-label="Tambah jumlah">+</button>
            </div>
        </div>
    `).join("");
}

function updateWishlistBadge() {
    document.getElementById("wishlistCount").textContent = liked.size;
}

function openCart() {
    cartPanel.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    overlay.classList.add("show");
}

function closeCart() {
    cartPanel.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    overlay.classList.remove("show");
}

/* =========================
   EVENT HANDLER
========================= */
allCategoriesBtn.addEventListener("click", () => {
    const isOpen = categoryDropdown.classList.toggle("open");
    allCategoriesBtn.setAttribute("aria-expanded", String(isOpen));
});

categoryDropdown.addEventListener("click", event => {
    const btn = event.target.closest("[data-category]");
    if (!btn) return;
    categoryDropdown.classList.remove("open");
    allCategoriesBtn.setAttribute("aria-expanded", "false");
    selectCategory(btn.dataset.category, true);
});

document.addEventListener("click", event => {
    if (!event.target.closest(".category-dropdown-wrap")) {
        categoryDropdown.classList.remove("open");
        allCategoriesBtn.setAttribute("aria-expanded", "false");
    }
});

document.getElementById("categoryFilters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectCategory(button.dataset.category, false);
});

document.getElementById("wishlistFilterBtn").addEventListener("click", () => {
    selectCategory("Favorit", true);
});

searchInput.addEventListener("input", () => renderProducts(false));

productGrid.addEventListener("click", event => {
    const addBtn = event.target.closest("[data-add]");
    if (addBtn) return addToCart(Number(addBtn.dataset.add));

    const likeBtn = event.target.closest("[data-like]");
    if (likeBtn) {
        const id = Number(likeBtn.dataset.like);
        liked.has(id) ? liked.delete(id) : liked.add(id);
        updateWishlistBadge();
        if (selectedCategory === "Favorit") {
            renderProducts(false);
        } else {
            likeBtn.classList.toggle("liked", liked.has(id));
            likeBtn.textContent = liked.has(id) ? "♥" : "♡";
        }
    }
});

bestSellerGrid.addEventListener("click", event => {
    const btn = event.target.closest("[data-quick-add]");
    if (!btn) return;
    addToCart(Number(btn.dataset.quickAdd), null, true);
});

document.getElementById("cartItems").addEventListener("click", event => {
    const button = event.target.closest("[data-qty]");
    if (!button) return;
    changeQuantity(button.dataset.qty, Number(button.dataset.delta));
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

document.getElementById("checkoutButton").addEventListener("click", () => {
    if (cart.length === 0) return;
    const msg = document.getElementById("cartMessage");
    msg.textContent = "Pesanan Anda siap diproses. Fitur pembayaran online akan dikembangkan pada tahap berikutnya.";
});

document.getElementById("newsletterForm").addEventListener("submit", event => {
    event.preventDefault();
    const email = document.getElementById("newsletterEmail").value;
    document.getElementById("newsletterMessage").textContent =
        `Terima kasih! Kode diskon 25% akan dikirim ke ${email}.`;
    event.target.reset();
});

/* =========================
   SCROLL HALUS
========================= */
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function slowScrollTo(targetY, duration = 900) {
    if (reduceMotion) return window.scrollTo(0, targetY);

    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        window.scrollTo(0, startY + distance * easeInOutCubic(progress));
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute("href");
    const target = hash === "#" ? null : document.querySelector(hash);
    if (hash !== "#" && !target) return;

    event.preventDefault();

    const headerHeight = document.querySelector(".site-header").offsetHeight;
    const y = target
        ? target.getBoundingClientRect().top + window.scrollY - headerHeight - 10
        : 0;

    const duration = Math.min(1200, Math.max(600, Math.abs(y - window.scrollY) * 0.7));
    slowScrollTo(Math.max(0, y), duration);
});

/* =========================
   INISIALISASI
========================= */
renderProducts();
renderBestSellers();
renderCart();
updateWishlistBadge();
startHeroAutoSlide();
