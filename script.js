/* =========================
   DATA PRODUK KOPIKITA
========================= */
const products = [
    { id: 1, name: "Espresso", category: "Espresso", description: "Kopi pekat dengan karakter rasa kuat.", price: 18000, image: "images/espresso.png", tone: "#f1e3d8", variants: ["Single", "Double"] },
    { id: 2, name: "Americano", category: "Espresso", description: "Espresso dengan tambahan air hangat.", price: 20000, image: "images/americano.png", tone: "#e6e3e0", variants: ["Hot", "Iced"] },
    { id: 3, name: "Kopi Susu Gula Aren", category: "Susu", description: "Perpaduan kopi, susu, dan gula aren.", price: 24000, image: "images/kopi-susu-gula-aren.png", tone: "#f4dcc0", variants: ["Regular", "Large"] },
    { id: 4, name: "Cappuccino", category: "Susu", description: "Espresso, susu, dan foam yang lembut.", price: 26000, image: "images/cappuccino.png", tone: "#f8dcd6", variants: ["Hot", "Iced"] },
    { id: 5, name: "Matcha Latte", category: "Non-Kopi", description: "Minuman matcha dengan susu creamy.", price: 25000, image: "images/matcha-latte.png", tone: "#e2ead9", variants: ["Hot", "Iced"] },
    { id: 6, name: "Cokelat", category: "Non-Kopi", description: "Minuman cokelat manis dan lembut.", price: 23000, image: "images/cokelat.png", tone: "#ecd9cf", variants: ["Hot", "Iced"] }
];

/* =========================
   STATE & ELEMEN
========================= */
let selectedCategory = "Semua";
let cart = [];
const liked = new Set();

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const resultInfo = document.getElementById("resultInfo");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");

/* =========================
   FORMAT RUPIAH
========================= */
function rupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency", currency: "IDR", maximumFractionDigits: 0
    }).format(value);
}

/* =========================
   MENAMPILKAN PRODUK
========================= */
function renderProducts(animate = false) {
    const keyword = searchInput.value.trim().toLowerCase();

    const filtered = products.filter(p => {
        const matchCategory = selectedCategory === "Semua" || p.category === selectedCategory;
        const matchKeyword = p.name.toLowerCase().includes(keyword) || p.description.toLowerCase().includes(keyword);
        return matchCategory && matchKeyword;
    });

    productGrid.classList.toggle("slide-in", animate === true);

    resultInfo.textContent = `Menampilkan ${filtered.length} dari ${products.length} menu.`;

    if (filtered.length === 0) {
        productGrid.innerHTML = `<p class="empty-cart" style="grid-column:1/-1">Menu yang Anda cari tidak ditemukan. Coba kata kunci lain.</p>`;
        return;
    }

    productGrid.innerHTML = filtered.map(p => `
        <article class="product-card">
            <div class="product-art" style="background:${p.tone}"><img src="${p.image}" alt="${p.name}" loading="lazy"></div>
            <span class="category-tag">${p.category}</span>
            <h3>${p.name}</h3>
            <p class="description">${p.description}</p>
            <p class="price">${rupiah(p.price)}</p>

            <div class="product-actions">
                <label for="variant-${p.id}" class="sr-only">Pilih varian</label>
                <select id="variant-${p.id}">
                    ${p.variants.map(v => `<option value="${v}">${v}</option>`).join("")}
                </select>
                <button class="add-button" data-add="${p.id}" type="button">Tambah ke keranjang</button>
                <button class="heart ${liked.has(p.id) ? "liked" : ""}" data-like="${p.id}" type="button" aria-label="Simpan ke favorit">${liked.has(p.id) ? "♥" : "♡"}</button>
            </div>
        </article>
    `).join("");
}

/* =========================
   NOTIFIKASI
========================= */
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2400);
}

/* =========================
   KERANJANG
========================= */
function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const variantElement = document.getElementById(`variant-${productId}`);
    if (!variantElement) return;

    const variant = variantElement.value;
    const key = `${productId}-${variant}`;
    const existing = cart.find(item => item.key === key);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ key, productId, name: product.name, variant, price: product.price, quantity: 1 });
    }

    renderCart();
    showToast(`${product.name} (${variant}) berhasil ditambahkan.`);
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
   EVENT
========================= */
document.getElementById("categoryFilters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;
    document.querySelectorAll(".filter").forEach(el => el.classList.toggle("active", el === button));
    renderProducts(true);
});

searchInput.addEventListener("input", () => renderProducts());

productGrid.addEventListener("click", event => {
    const addBtn = event.target.closest("[data-add]");
    if (addBtn) return addToCart(Number(addBtn.dataset.add));

    const likeBtn = event.target.closest("[data-like]");
    if (likeBtn) {
        const id = Number(likeBtn.dataset.like);
        liked.has(id) ? liked.delete(id) : liked.add(id);
        likeBtn.classList.toggle("liked", liked.has(id));
        likeBtn.textContent = liked.has(id) ? "♥" : "♡";
    }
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
    slideIn(msg);
});

document.getElementById("newsletterForm").addEventListener("submit", event => {
    event.preventDefault();
    const email = document.getElementById("newsletterEmail").value;
    const nmsg = document.getElementById("newsletterMessage");
    nmsg.textContent = `Terima kasih! Kode diskon 25% akan dikirim ke ${email}.`;
    slideIn(nmsg);
    event.target.reset();
});

/* =========================
   ANIMASI GESER PELAN
========================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// memicu ulang animasi geser pada sebuah elemen
function slideIn(element) {
    element.classList.remove("slide");
    void element.offsetWidth;
    element.classList.add("slide");
}

// gerakan awal lambat, tengah cepat, akhir lambat lagi
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function slowScrollTo(targetY, duration = 1400) {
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

// semua tombol / tautan menuju bagian halaman (#katalog, #promo, #tentang, dst.)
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

    // durasi menyesuaikan jarak, minimal 0,9 detik dan maksimal 2 detik
    const duration = Math.min(2000, Math.max(900, Math.abs(y - window.scrollY) * 0.9));
    slowScrollTo(Math.max(0, y), duration);
});

/* =========================
   INISIALISASI
========================= */
renderProducts();
renderCart();