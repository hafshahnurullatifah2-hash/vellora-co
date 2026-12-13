// Nomor WhatsApp Admin Vellora & Co (Format Internasional tanpa + atau spasi)
const DEFAULT_ADMIN_WHATSAPP_NUMBER = "6287867268046";
const STORAGE_ADMIN_WA_KEY = "vellora_admin_wa_v2";

function normalizeWhatsappNumber(rawNum) {
    let digits = String(rawNum || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) {
        digits = "62" + digits.slice(1);
    } else if (digits.startsWith("8")) {
        digits = "62" + digits;
    }
    return digits;
}

function loadAdminWhatsappNumber() {
    try {
        const saved = localStorage.getItem(STORAGE_ADMIN_WA_KEY);
        const normalized = normalizeWhatsappNumber(saved);
        if (normalized.length >= 10) return normalized;
    } catch (e) {
        console.warn("Gagal memuat nomor WA admin:", e);
    }
    return DEFAULT_ADMIN_WHATSAPP_NUMBER;
}

let ADMIN_WHATSAPP_NUMBER = loadAdminWhatsappNumber();

function syncAdminWhatsappSettingInput() {
    const input = document.getElementById("admin-wa-setting-input");
    if (input) {
        input.value = ADMIN_WHATSAPP_NUMBER;
    }
}

function saveAdminWhatsappNumber() {
    const input = document.getElementById("admin-wa-setting-input");
    if (!input) return;
    const normalized = normalizeWhatsappNumber(input.value);
    if (normalized.length < 10) {
        showToast("Format nomor WA tidak valid! Contoh: 6281234567890 atau 081234567890");
        return;
    }
    ADMIN_WHATSAPP_NUMBER = normalized;
    input.value = normalized;
    try {
        localStorage.setItem(STORAGE_ADMIN_WA_KEY, normalized);
    } catch (e) {
        console.warn("Gagal menyimpan nomor WA admin:", e);
    }
    showToast(`Nomor WhatsApp admin terhubung ke +${normalized}`);
}

function buildWhatsappOrderUrl(rawNumber, messageText) {
    const targetWa = normalizeWhatsappNumber(rawNumber) || DEFAULT_ADMIN_WHATSAPP_NUMBER;
    return `https://wa.me/${targetWa}?text=${encodeURIComponent(messageText)}`;
}

function syncWaDirectLink(waUrl) {
    const linkEl = document.getElementById("wa-direct-link");
    if (linkEl && waUrl) {
        linkEl.href = waUrl;
    }
}

function triggerWhatsappRedirect(waUrl, targetWa) {
    syncWaDirectLink(waUrl);
    try {
        const openedWin = window.open(waUrl, "_blank", "noopener,noreferrer");
        if (openedWin) {
            showToast(`Membuka WhatsApp ke +${targetWa}...`);
            return;
        }
    } catch (err) {
        console.warn("window.open diblokir:", err);
    }
    showToast("Klik tombol 'Buka Aplikasi WhatsApp' di bawah untuk membuka WhatsApp.");
}

// Kredensial Autentikasi Admin & Kunci Penyimpanan
const ADMIN_CREDENTIALS = {
    email: "admin@vellora.co",
    username: "vellora&co",
    password: "vellora26"
};
const ADMIN_SESSION_KEY = "vellora_admin_authenticated";
const STORAGE_PRODUCTS_KEY = "vellora_products_v4";
const STORAGE_ORDERS_KEY = "vellora_orders_v4";
const PRODUCT_IMAGE_PATHS = {
    "Bella.jpeg": "img/Bella.jpeg",
    "Hamperts.jpeg": "img/Hamperts.jpeg",
    "Pasmina Kaos.jpeg": "img/Pasmina Kaos.jpeg",
    "Segi Empat.jpeg": "img/Segi Empat.jpeg"
};

function resolveProductImagePath(image) {
    if (typeof image !== "string" || !image) return image;
    const relativePath = image.replace(/\\/g, "/");
    if (relativePath.startsWith("/") || /^[a-z][a-z\d+.-]*:/i.test(relativePath)) return image;
    const fileName = relativePath.replace(/^\.\//, "");
    return PRODUCT_IMAGE_PATHS[fileName] || image;
}

const DEFAULT_PRODUCTS = [
    {
        id: "voal-paris",
        name: "Voal Paris Premium",
        category: "Segi Empat",
        material: "Voal Paris merupakan kain hijab yang memiliki tekstur halus, lembut, ringan, dan mudah dibentuk. Memiliki tampilan simpel dengan kesan elegan. Voal Paris Halus",
        badge: "Favorit",
        price: 20000,
        stock: 30,
        image: "img/Segi Empat.jpeg",
        description: "Kerudung Voal Paris cocok digunakan untuk aktivitas sehari-hari. Bahannya ringan, nyaman dipakai, mudah ditata, dan mudah dipadukan dengan berbagai outfit. Pilihan tepat untuk tampilan simpel, anggun, dan stylish.",
        colors: [
            { name: "Warm Beige", hex: "#DECBB7" },
            { name: "Soft Blush", hex: "#EBC3CB" },
            { name: "Mocca", hex: "#9E8272" },
            { name: "Charcoal", hex: "#4A4444" },
            { name: "Hitam", hex: "#000000"},
            { name: "Dusty Pink/ Mauve", hex: "#BB97A3"}
        ],
        selectedColorIndex: 0
    },
    {
        id: "bergo",
        name: "Bergo Instan Malay",
        category: "Bergo",
        material: "Bergo Malay umumnya menggunakan bahan jersey atau spandeks premium yang lembut, ringan, elastis, dan nyaman digunakan",
        badge: "Baru",
        price: 30000,
        stock: 15,
        image: "img/Bergo instan malay.jpeg",
        description: "Bergo Malay memiliki desain simpel dan praktis dengan tampilan feminin dan elegan. Mudah digunakan tanpa perlu banyak jarum, cocok untuk aktivitas sehari-hari maupun bepergian.",
        colors: [
            { name: "Dusty Rose", hex: "#CE939F" },
            { name: "Vanilla Cream", hex: "#F2E9DC" },
            { name: "Hazelnut", hex: "#AC8A73" },
            { name: "Hitam", hex: "#000000"},
            { name: "Light Gray", hex: "#D3D3D3"},
            { name: "Caramel", hex: "• #613613"},
            { name: "Mocha", hex: "#A38068"}
        ],
        selectedColorIndex: 0
    },
    {
        id: "pasmina",
        name: "Pasmina Kaos",
        category: "Pasmina",
        material: "Pashmina kaos menggunakan bahan kaos yang lembut, adem, elastis, dan memiliki tekstur lentur sehingga nyaman digunakan.",
        badge: "Best Seller",
        price: 45000,
        stock: 40,
        image: "img/Pasmina Kaos.jpeg",
        description: "Pashmina kaos hadir dengan bahan yang nyaman dan mudah dibentuk. Memiliki tekstur lembut serta fleksibel, cocok untuk berbagai gaya hijab sehari-hari dengan tampilan simpel dan modis.",
        colors: [
            { name: "Dusty Rose", hex: "#CE939F" },
            { name: "Vanilla Cream", hex: "#F2E9DC" },
            { name: "Hazelnut", hex: "#AC8A73" },
            { name: "Hitam", hex: "#000000"},
            { name: "Dusty Pink/ Mauve", hex: "#BB97A3"},
            { name: "Beige Cream", hex: "#EEDEC5"},
            { name: "Oat/Cream", hex: "#E8DEC8"},
            { name: "Light Grey/Misty", hex: "#C5C8CE"}
        ],
        selectedColorIndex: 0
    },
    {
        id: "Bella",
        name: "Bella Square",
        category: "Segi Empat",
        material: "Menggunakan bahan Bella Premium yang memiliki tekstur lembut, halus, ringan, dan jatuh sehingga memberikan tampilan yang elegan",
        badge: "Baru",
        price: 20000,
        stock: 50,
        image: "img/Bella.jpeg",
        description: "Kerudung segi empat Bella Premium hadir dengan bahan berkualitas yang nyaman digunakan dan mudah dibentuk. Cocok untuk melengkapi penampilan sehari-hari maupun acara formal.",
        colors: [
            { name: "Dusty Rose", hex: "#CE939F" },
            { name: "Vanilla Cream", hex: "#F2E9DC" },
            { name: "Hazelnut", hex: "#AC8A73" },
            { name: "Hitam", hex: "#000000"},
            { name: "Vanilla Cream", hex: "#F2E9DC"},
            { name: "Mauve Tua", hex: "#A4477E"},
            { name: "Beige", hex: "#D7BAAC"},
            { name: "Deep Plum", hex: "#574057"},
            { name: "Soft Blush Pink", hex: "#FFD5CE  "},
            { name: "Sage Green", hex: "#A8CEB6 "},
            { name: "Maroon", hex: "#800000"}
        ],
        selectedColorIndex: 0
    },
    {
        id: "Pasmina",
        name: "Pamsina Viscose",
        category: "Pasmina",
        material: "Pashmina Viscose menggunakan serat viscose yang memiliki tekstur lembut, halus, ringan, dan terasa adem saat digunakan.",
        badge: "Baru",
        price: 45000,
        stock: 50,
        image: "img/Pasmina Viscose.jpeg",
        description: "Pashmina Viscose hadir dengan bahan yang lembut dan nyaman, memiliki karakteristik jatuh sehingga mudah ditata. Cocok untuk menunjang penampilan sehari-hari dengan kesan anggun dan elegan.",
        colors: [
            { name: "Dusty Rose", hex: "#CE939F" },
            { name: "Vanilla Cream", hex: "#F2E9DC" },
            { name: "Hazelnut", hex: "#AC8A73" },
            { name: "Hitam", hex: "#000000"},
            { name: "Vanilla Cream", hex: "#F2E9DC"},
            { name: "Beige", hex: "#D7BAAC"},
            { name: "Deep Plum", hex: "#574057"},
            { name: "Peach Pink", hex: "#FF9A8A"},
        ],
        selectedColorIndex: 0
    },
];

const DEFAULT_ORDERS = [
    {
        id: "ORD-101",
        customerName: "Aulia Rahma",
        customerWa: "081298765432",
        productName: "Voal Paris Premium",
        color: "Warm Beige",
        qty: 2,
        total: 60000,
        address: "Jl. Telekomunikasi No. 1, Buahbatu, Bandung",
        status: "Diproses",
        time: "Hari ini, 10:15"
    }
];

let products = loadProductsFromStorage();
let orders = loadOrdersFromStorage();
let currentCategory = "Semua";
let currentAdminTab = "products";
let pendingConfirmCallback = null;

function loadProductsFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_PRODUCTS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.map(product => ({
                    ...product,
                    image: resolveProductImagePath(product.image)
                }));
            }
        }
    } catch (e) {
        console.warn("Gagal memuat produk dari localStorage:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
}

function loadOrdersFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) {
        console.warn("Gagal memuat pesanan dari localStorage:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_ORDERS));
}

function saveProductsToStorage() {
    try {
        localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch (e) {
        console.warn("Gagal menyimpan produk ke localStorage:", e);
        showToast("Penyimpanan browser penuh! Coba gunakan ukuran gambar lebih kecil atau URL gambar.");
    }
}

const SAMPLE_HIJAB_PRESETS = {
    "pashmina-pink": "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#F6E7E7"/><circle cx="200" cy="185" r="125" fill="#E8C2CA" opacity="0.55"/><path d="M200 75 C115 75, 72 145, 68 255 C64 325, 102 368, 152 375 L248 375 C298 368, 336 325, 332 255 C328 145, 285 75, 200 75 Z" fill="#C98A98"/><path d="M82 265 Q200 325 318 265 C310 325 268 375 200 380 C132 375 90 325 82 265 Z" fill="#A96A78" opacity="0.65"/><ellipse cx="200" cy="185" rx="64" ry="82" fill="#FFFDF9"/><text x="200" y="430" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#3E3636">Pashmina Dusty Pink</text><text x="200" y="456" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#7A6E6E">Vellora & Co Editorial Slot</text></svg>`),
    "voal-beige": "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#F7F3EE"/><circle cx="200" cy="185" r="125" fill="#E8DFD3" opacity="0.8"/><path d="M200 78 C122 78, 82 145, 76 250 L324 250 C318 145, 278 78, 200 78 Z" fill="#D5BE9E"/><path d="M84 250 L135 375 L265 375 L316 250 Z" fill="#C4AA87"/><ellipse cx="200" cy="185" rx="62" ry="80" fill="#FFFDF9"/><text x="200" y="430" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#3E3636">Voal Warm Beige</text><text x="200" y="456" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#7A6E6E">Vellora & Co Editorial Slot</text></svg>`),
    "bergo-cream": "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#FFFDF9"/><circle cx="200" cy="185" r="125" fill="#F6E7E7" opacity="0.7"/><path d="M200 72 C118 72, 74 142, 66 260 C62 320, 96 365, 146 378 L254 378 C304 365, 338 320, 334 260 C326 142, 282 72, 200 72 Z" fill="#E8D8C5"/><path d="M128 112 Q200 92 272 112 Q256 142 200 142 Q144 142 128 112 Z" fill="#D4C0A8"/><ellipse cx="200" cy="188" rx="60" ry="76" fill="#FFFFFF"/><text x="200" y="430" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#3E3636">Bergo Cream Instan</text><text x="200" y="456" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#7A6E6E">Vellora & Co Editorial Slot</text></svg>`)
};

function escapeAttr(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function saveOrdersToStorage() {
    try {
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch (e) {
        console.warn("Gagal menyimpan pesanan ke localStorage:", e);
    }
}

function switchView(viewName) {
    const storeView = document.getElementById("store-view");
    const adminView = document.getElementById("admin-view");

    if (!storeView || !adminView) return;

    if (viewName === "admin") {
        if (!isAdminLoggedIn()) {
            openLoginModal();
            return;
        }
        storeView.classList.add("hidden");
        adminView.classList.remove("hidden");
        renderAdminPanel();
        window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
        adminView.classList.add("hidden");
        storeView.classList.remove("hidden");
        renderCatalog();
    }
}

function setAdminTab(tabName) {
    currentAdminTab = tabName;
    const productsTab = document.getElementById("admin-tab-products");
    const ordersTab = document.getElementById("admin-tab-orders");
    const btnProducts = document.getElementById("tab-btn-products");
    const btnOrders = document.getElementById("tab-btn-orders");

    if (!productsTab || !ordersTab || !btnProducts || !btnOrders) return;

    if (tabName === "orders") {
        productsTab.classList.add("hidden");
        ordersTab.classList.remove("hidden");
        btnOrders.classList.remove("bg-vellora-beige", "text-vellora-dark");
        btnOrders.classList.add("bg-vellora-dark", "text-white");
        btnProducts.classList.remove("bg-vellora-dark", "text-white");
        btnProducts.classList.add("bg-vellora-beige", "text-vellora-dark");
    } else {
        ordersTab.classList.add("hidden");
        productsTab.classList.remove("hidden");
        btnProducts.classList.remove("bg-vellora-beige", "text-vellora-dark");
        btnProducts.classList.add("bg-vellora-dark", "text-white");
        btnOrders.classList.remove("bg-vellora-dark", "text-white");
        btnOrders.classList.add("bg-vellora-beige", "text-vellora-dark");
    }
    renderAdminPanel();
}

function isAdminLoggedIn() {
    try {
        return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
    } catch (e) {
        return false;
    }
}

function updateAdminNavUI() {
    const loggedIn = isAdminLoggedIn();
    const navBtn = document.getElementById("nav-admin-btn");
    const navIcon = document.getElementById("nav-admin-icon");
    const navLabel = document.getElementById("nav-admin-label");
    const navBadge = document.getElementById("admin-order-badge");

    const mobIcon = document.getElementById("mobile-admin-icon");
    const mobLabel = document.getElementById("mobile-admin-label");
    const mobBadge = document.getElementById("mobile-admin-badge");

    if (loggedIn) {
        navBtn?.classList.remove("bg-vellora-beige", "text-vellora-dark");
        navBtn?.classList.add("bg-emerald-50", "text-emerald-800", "border-emerald-200");
        if (navIcon) navIcon.className = "fa-solid fa-circle-check text-emerald-600 text-xs";
        if (navLabel) navLabel.textContent = "Admin Aktif";
        navBadge?.classList.remove("hidden");

        if (mobIcon) mobIcon.className = "fa-solid fa-circle-check text-emerald-600 mr-2";
        if (mobLabel) mobLabel.textContent = "Admin (Admin Aktif)";
        mobBadge?.classList.remove("hidden");
    } else {
        navBtn?.classList.remove("bg-emerald-50", "text-emerald-800", "border-emerald-200");
        navBtn?.classList.add("bg-vellora-beige", "text-vellora-dark");
        if (navIcon) navIcon.className = "fa-solid fa-lock text-vellora-pinkDark text-xs";
        if (navLabel) navLabel.textContent = "Admin";
        navBadge?.classList.add("hidden");

        if (mobIcon) mobIcon.className = "fa-solid fa-lock text-vellora-pinkDark mr-2";
        if (mobLabel) mobLabel.textContent = "Admin (Login)";
        mobBadge?.classList.add("hidden");
    }
}

function handleAdminNavClick() {
    if (isAdminLoggedIn()) {
        switchView("admin");
    } else {
        openLoginModal();
    }
}

function openLoginModal() {
    document.getElementById("login-error-box")?.classList.add("hidden");
    document.getElementById("admin-login-form")?.reset();
    const passInput = document.getElementById("admin-password");
    if (passInput) passInput.type = "password";
    const eyeIcon = document.getElementById("password-eye-icon");
    if (eyeIcon) eyeIcon.className = "fa-regular fa-eye text-sm";
    document.getElementById("admin-login-modal")?.classList.remove("hidden");
}

function closeLoginModal() {
    document.getElementById("admin-login-modal")?.classList.add("hidden");
}

function togglePasswordVisibility() {
    const passInput = document.getElementById("admin-password");
    const eyeIcon = document.getElementById("password-eye-icon");
    if (!passInput || !eyeIcon) return;
    if (passInput.type === "password") {
        passInput.type = "text";
        eyeIcon.className = "fa-regular fa-eye-slash text-sm";
    } else {
        passInput.type = "password";
        eyeIcon.className = "fa-regular fa-eye text-sm";
    }
}

function fillDemoCredentials() {
    const userEl = document.getElementById("admin-username");
    const passEl = document.getElementById("admin-password");
    if (userEl) userEl.value = ADMIN_CREDENTIALS.email;
    if (passEl) passEl.value = ADMIN_CREDENTIALS.password;
    document.getElementById("login-error-box")?.classList.add("hidden");
    showToast("Kredensial akun demo telah diisi otomatis.");
}

function handleAdminLogin(event) {
    event.preventDefault();
    const inputUser = (document.getElementById("admin-username")?.value || "").trim().toLowerCase();
    const inputPass = document.getElementById("admin-password")?.value || "";
    const errorBox = document.getElementById("login-error-box");
    const errorText = document.getElementById("login-error-text");

    const isValidUser = (inputUser === ADMIN_CREDENTIALS.email || inputUser === ADMIN_CREDENTIALS.username);
    const isValidPass = (inputPass === ADMIN_CREDENTIALS.password);

    if (isValidUser && isValidPass) {
        try {
            sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        } catch (e) {
            console.warn("Gagal menyimpan sesi admin:", e);
        }
        errorBox?.classList.add("hidden");
        closeLoginModal();
        updateAdminNavUI();
        switchView("admin");
        showToast("Login berhasil! Selamat datang di dasbor Admin.");
    } else {
        if (errorText) errorText.textContent = "Username/Email atau Password salah.";
        errorBox?.classList.remove("hidden");
    }
}

function logoutAdmin() {
    try {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (e) {
        console.warn("Gagal menghapus sesi admin:", e);
    }
    updateAdminNavUI();
    switchView("store");
    showToast("Anda telah keluar dari dasbor Admin.");
}

function formatRupiah(number) {
    return "Rp " + Number(number || 0).toLocaleString("id-ID");
}

function adjustColor(hex, amount) {
    let col = (hex || "#D8A7B1").replace("#", "");
    if (col.length !== 6) col = "D8A7B1";
    let num = parseInt(col, 16);
    if (Number.isNaN(num)) num = 0xD8A7B1;
    let r = Math.min(255, Math.max(0, (num >> 16) + amount));
    let g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    let b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return "#" + (g | (b << 8) | (r << 16)).toString(16).padStart(6, "0");
}

function renderCatalog() {
    const grid = document.getElementById("product-grid");
    const emptyState = document.getElementById("empty-catalog-state");
    if (!grid || !emptyState) return;

    const searchQuery = (document.getElementById("search-input")?.value || "").toLowerCase().trim();

    const filtered = products.filter(p => {
        const matchCat = currentCategory === "Semua" || p.category === currentCategory;
        const matchSearch = (p.name || "").toLowerCase().includes(searchQuery) ||
            (p.material || "").toLowerCase().includes(searchQuery) ||
            (p.category || "").toLowerCase().includes(searchQuery);
        return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = "";
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");
    grid.innerHTML = filtered.map(product => {
        const safeIdx = Math.min(product.selectedColorIndex || 0, Math.max(0, product.colors.length - 1));
        const activeColor = product.colors[safeIdx] || { name: "Dusty Pink", hex: "#D8A7B1" };
        const shadowColor = adjustColor(activeColor.hex, -28);
        const isOutOfStock = product.stock <= 0;
        const isLowStock = product.stock > 0 && product.stock <= 5;

        let stockBadge = `<span class="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">Tersedia (${product.stock})</span>`;
        if (isOutOfStock) {
            stockBadge = `<span class="px-3 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700">Stok Habis</span>`;
        } else if (isLowStock) {
            stockBadge = `<span class="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Stok Terbatas (${product.stock})</span>`;
        }

        const labelBadge = product.badge
            ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-vellora-pinkDark text-white shadow-xs">${product.badge}</span>`
            : "";

        const swatchesHTML = product.colors.map((c, idx) => `
            <button type="button"
                onclick="selectProductColor('${product.id}', ${idx})"
                title="${escapeAttr(c.name)}"
                style="background-color: ${escapeAttr(c.hex)};"
                class="w-6 h-6 rounded-full border border-black/15 swatch-ring ${idx === safeIdx ? 'active' : ''}">
            </button>
        `).join("");

        return `
        <article class="bg-white rounded-3xl border border-vellora-sand overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group">
            <div>
                <div class="hijab-photo-slot relative w-full bg-gradient-to-b from-vellora-beige/70 to-vellora-cream flex flex-col items-center justify-center overflow-hidden">
                    ${product.image ? `
                        <img src="${escapeAttr(product.image)}" alt="${escapeAttr(product.name)} - ${escapeAttr(activeColor.name)}"
                            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                        <div class="hidden w-full h-full flex flex-col items-center justify-center p-4">
                            <svg viewBox="0 0 200 160" class="w-36 h-36 drop-shadow">
                                <path d="M100 16 C60 16, 38 50, 35 98 C32 124, 48 140, 72 143 L128 143 C152 140, 168 124, 165 98 C162 50, 140 16, 100 16 Z" fill="${activeColor.hex}"/>
                                <path d="M44 102 Q100 128 156 102 C152 128 132 143 100 145 C68 143 48 128 44 102 Z" fill="${shadowColor}" opacity="0.6"/>
                                <ellipse cx="100" cy="66" rx="28" ry="35" fill="#FAF8F5"/>
                                <path d="M72 62 Q63 98 93 116 Q74 96 74 66 Z" fill="${shadowColor}" opacity="0.45"/>
                                <path d="M128 62 Q137 98 107 116 Q126 96 126 66 Z" fill="${shadowColor}" opacity="0.45"/>
                            </svg>
                            <span class="text-[10px] text-vellora-muted mt-1">Foto belum tersedia • Ilustrasi ${activeColor.name}</span>
                        </div>
                    ` : `
                        <div class="w-full h-full flex flex-col items-center justify-center p-4">
                            <svg viewBox="0 0 200 160" class="w-40 h-40 transition-transform duration-300 group-hover:scale-105 drop-shadow">
                                <path d="M100 16 C60 16, 38 50, 35 98 C32 124, 48 140, 72 143 L128 143 C152 140, 168 124, 165 98 C162 50, 140 16, 100 16 Z" fill="${activeColor.hex}"/>
                                <path d="M44 102 Q100 128 156 102 C152 128 132 143 100 145 C68 143 48 128 44 102 Z" fill="${shadowColor}" opacity="0.6"/>
                                <ellipse cx="100" cy="66" rx="28" ry="35" fill="#FAF8F5"/>
                                <path d="M72 62 Q63 98 93 116 Q74 96 74 66 Z" fill="${shadowColor}" opacity="0.45"/>
                                <path d="M128 62 Q137 98 107 116 Q126 96 126 66 Z" fill="${shadowColor}" opacity="0.45"/>
                            </svg>
                            <span class="mt-1 text-[10px] font-medium text-vellora-muted bg-white/85 px-2.5 py-0.5 rounded-full border border-vellora-sand/70">
                                Slot Gambar • ${activeColor.name}
                            </span>
                        </div>
                    `}

                    <div class="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
                        <span class="px-3 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-vellora-dark border border-vellora-sand backdrop-blur-xs">
                            ${product.category}
                        </span>
                        ${labelBadge}
                    </div>
                    <div class="absolute top-3 right-3 z-10">
                        ${stockBadge}
                    </div>

                    <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                        <span class="text-[11px] font-medium text-vellora-dark bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full border border-vellora-sand/80 shadow-2xs">
                            Warna: <strong>${activeColor.name}</strong>
                        </span>
                        ${isAdminLoggedIn() ? `
                            <button type="button" onclick="openProductCrudModal('${product.id}')" title="Ubah Foto / Detail Produk"
                                class="px-2.5 py-1 rounded-full bg-vellora-dark/90 hover:bg-vellora-pinkDark text-white text-[10px] font-semibold transition flex items-center gap-1 shadow-2xs">
                                <i class="fa-solid fa-camera"></i>
                                <span>Atur Foto</span>
                            </button>
                        ` : ''}
                    </div>
                </div>

                <div class="p-5 pb-3">
                    <h3 class="font-serif text-xl font-bold text-vellora-dark leading-snug">${product.name}</h3>
                    <p class="text-xs font-semibold text-vellora-pinkDark mt-0.5">Bahan: ${product.material}</p>
                    <p class="text-xs text-vellora-muted mt-2 line-clamp-2 leading-relaxed">${product.description}</p>

                    <div class="mt-4">
                        <span class="text-[11px] uppercase tracking-wider font-bold text-vellora-muted block mb-2">Pilih Varian Warna (${product.colors.length}):</span>
                        <div class="flex flex-wrap items-center gap-2.5">
                            ${swatchesHTML}
                        </div>
                    </div>
                </div>
            </div>

            <div class="p-5 pt-3 mt-2 border-t border-vellora-sand/60 flex items-center justify-between gap-3">
                <div>
                    <span class="text-[11px] text-vellora-muted block">Harga</span>
                    <span class="font-serif text-xl font-bold text-vellora-dark">${formatRupiah(product.price)}</span>
                </div>
                <button type="button"
                    onclick="openOrderModal('${product.id}')"
                    ${isOutOfStock ? 'disabled' : ''}
                    class="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
                        isOutOfStock
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-vellora-pink hover:bg-vellora-pinkDark text-white shadow-sm'
                    }">
                    <i class="fa-brands fa-whatsapp"></i>
                    <span>${isOutOfStock ? 'Habis' : 'Pesan Sekarang'}</span>
                </button>
            </div>
        </article>
        `;
    }).join("");
}

function selectProductColor(productId, colorIndex) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.selectedColorIndex = colorIndex;
        renderCatalog();
    }
}

function setCategory(category) {
    currentCategory = category;
    document.querySelectorAll(".cat-btn").forEach(btn => {
        if (btn.dataset.cat === category) {
            btn.classList.remove("bg-vellora-beige", "text-vellora-dark");
            btn.classList.add("bg-vellora-dark", "text-white");
        } else {
            btn.classList.remove("bg-vellora-dark", "text-white");
            btn.classList.add("bg-vellora-beige", "text-vellora-dark");
        }
    });
    renderCatalog();
}

function resetFilters() {
    const searchEl = document.getElementById("search-input");
    if (searchEl) searchEl.value = "";
    setCategory("Semua");
}

function openOrderModal(preselectedProductId = null) {
    const modal = document.getElementById("order-modal");
    const productSelect = document.getElementById("cust-product");
    const previewBox = document.getElementById("wa-preview-box");
    const errorBox = document.getElementById("form-error-box");

    previewBox?.classList.add("hidden");
    errorBox?.classList.add("hidden");

    if (productSelect) {
        productSelect.innerHTML = products.map(p => `
            <option value="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
                ${p.name} — ${formatRupiah(p.price)} ${p.stock <= 0 ? '(Stok Habis)' : `(Stok: ${p.stock})`}
            </option>
        `).join("");

        if (preselectedProductId) {
            productSelect.value = preselectedProductId;
        } else {
            const firstAvailable = products.find(p => p.stock > 0);
            if (firstAvailable) productSelect.value = firstAvailable.id;
        }
    }

    updateModalColorOptions(true);
    modal?.classList.remove("hidden");
}

function closeOrderModal() {
    document.getElementById("order-modal")?.classList.add("hidden");
}

function updateModalColorOptions(useCardSelectedColor = false) {
    const productId = document.getElementById("cust-product")?.value;
    const product = products.find(p => p.id === productId);
    const colorSelect = document.getElementById("cust-color");
    const qtyInput = document.getElementById("cust-qty");

    if (!product || !colorSelect || !qtyInput) return;

    colorSelect.innerHTML = product.colors.map((c, idx) => `
        <option value="${escapeAttr(c.name)}" ${useCardSelectedColor && idx === (product.selectedColorIndex || 0) ? 'selected' : ''}>
            ${c.name}
        </option>
    `).join("");

    qtyInput.max = product.stock > 0 ? product.stock : 1;
    if (parseInt(qtyInput.value, 10) > product.stock && product.stock > 0) {
        qtyInput.value = product.stock;
    }

    updateOrderTotalPreview();
}

function handleOrderPreviewImgError() {
    const imgEl = document.getElementById("order-preview-img");
    const svgWrap = document.getElementById("order-preview-svg-wrap");
    const slotBadge = document.getElementById("order-preview-slot-badge");
    imgEl?.classList.add("hidden");
    svgWrap?.classList.remove("hidden");
    if (slotBadge) slotBadge.textContent = "Ilustrasi Varian (Foto tidak dimuat)";
}

function updateOrderTotalPreview() {
    const productId = document.getElementById("cust-product").value;
    const colorName = document.getElementById("cust-color").value;
    const qty = parseInt(document.getElementById("cust-qty").value) || 1;
    const product = products.find(p => p.id === productId);

    if (!product) return;

    const total = product.price * qty;
    document.getElementById("modal-total-price").textContent = formatRupiah(total);

    const targetWa = normalizeWhatsappNumber(ADMIN_WHATSAPP_NUMBER) || DEFAULT_ADMIN_WHATSAPP_NUMBER;
    const draftMsg = `Halo Admin *Vellora & Co*, saya mau tanya/pesan *${product.name}* (${colorName}) sebanyak ${qty} pcs (Estimasi ${formatRupiah(total)}).`;
    syncWaDirectLink(buildWhatsappOrderUrl(targetWa, draftMsg));

    const matchedColor = product.colors.find(c => c.name === colorName) || product.colors[0] || { name: "Dusty Pink", hex: "#D8A7B1" };
    const titleEl = document.getElementById("order-preview-title");
    const metaEl = document.getElementById("order-preview-meta");
    if (titleEl) titleEl.textContent = product.name;
    if (metaEl) metaEl.textContent = `Warna: ${matchedColor.name} • ${formatRupiah(product.price)}/pcs`;

    const prevImg = document.getElementById("order-preview-img");
    const prevSvgWrap = document.getElementById("order-preview-svg-wrap");
    const slotBadge = document.getElementById("order-preview-slot-badge");

    if (product.image) {
        if (prevImg) {
            prevImg.src = product.image;
            prevImg.alt = `${product.name} - ${matchedColor.name}`;
            prevImg.classList.remove("hidden");
        }
        prevSvgWrap?.classList.add("hidden");
        if (slotBadge) slotBadge.textContent = "Foto Produk Terpasang";
    } else {
        prevImg?.classList.add("hidden");
        prevSvgWrap?.classList.remove("hidden");
        document.getElementById("order-svg-hijab")?.setAttribute("fill", matchedColor.hex);
        document.getElementById("order-svg-shadow")?.setAttribute("fill", adjustColor(matchedColor.hex, -28));
        if (slotBadge) slotBadge.textContent = `Ilustrasi ${matchedColor.name}`;
    }

    const stockInfo = document.getElementById("modal-stock-info");
    if (stockInfo) {
        if (product.stock <= 0) {
            stockInfo.textContent = "Stok Habis";
            stockInfo.className = "text-[11px] font-semibold text-red-600";
        } else {
            stockInfo.textContent = `Tersedia (${product.stock} pcs siap kirim)`;
            stockInfo.className = "text-[11px] font-semibold text-emerald-700";
        }
    }
}

function handleOrderSubmit(event) {
    event.preventDefault();

    const name = (document.getElementById("cust-name")?.value || "").trim();
    const custWa = (document.getElementById("cust-wa")?.value || "").trim();
    const productId = document.getElementById("cust-product")?.value || "";
    const color = document.getElementById("cust-color")?.value || "";
    const qty = parseInt(document.getElementById("cust-qty")?.value, 10) || 1;
    const address = (document.getElementById("cust-address")?.value || "").trim();
    const errorBox = document.getElementById("form-error-box");
    const errorText = document.getElementById("form-error-text");

    const product = products.find(p => p.id === productId);

    if (!name || !custWa || !product || !address) {
        if (errorText) errorText.textContent = "Mohon lengkapi Nama, No. WhatsApp, Jenis Kerudung, dan Alamat Pengiriman.";
        errorBox?.classList.remove("hidden");
        return;
    }

    if (qty < 1 || qty > product.stock) {
        if (errorText) errorText.textContent = `Jumlah pesanan tidak valid. Stok tersedia saat ini: ${product.stock} pcs.`;
        errorBox?.classList.remove("hidden");
        return;
    }

    errorBox?.classList.add("hidden");

    const total = product.price * qty;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")} WIB`;

    const newOrder = {
        id: "ORD-" + String(Math.floor(100 + Math.random() * 900)),
        customerName: name,
        customerWa: custWa,
        productName: product.name,
        color: color,
        qty: qty,
        total: total,
        address: address,
        status: "Menunggu Konfirmasi",
        time: `Hari ini, ${timeStr}`
    };

    orders.unshift(newOrder);
    saveOrdersToStorage();

    product.stock = Math.max(0, product.stock - qty);
    saveProductsToStorage();

    const messageText =
`Halo Admin *Vellora & Co* 👋
Saya ingin memesan kerudung dengan detail berikut:

• *Nama:* ${name}
• *No. WhatsApp:* ${custWa}
• *Jenis Kerudung:* ${product.name} (${product.category})
• *Warna:* ${color}
• *Jumlah:* ${qty} pcs
• *Estimasi Total:* ${formatRupiah(total)}
• *Alamat Pengiriman:* ${address}

Mohon informasi ketersediaan dan total ongkirnya ya, Kak. Terima kasih!`;

    const targetWa = normalizeWhatsappNumber(ADMIN_WHATSAPP_NUMBER) || DEFAULT_ADMIN_WHATSAPP_NUMBER;
    const waUrl = buildWhatsappOrderUrl(targetWa, messageText);
    syncWaDirectLink(waUrl);

    const targetLabelEl = document.getElementById("wa-target-number-label");
    if (targetLabelEl) {
        targetLabelEl.textContent = `+${targetWa}`;
    }

    document.getElementById("wa-message-preview").textContent = messageText;
    document.getElementById("wa-preview-box").classList.remove("hidden");

    renderCatalog();
    renderAdminPanel();
    triggerWhatsappRedirect(waUrl, targetWa);
}

function copyWhatsAppMessage() {
    const text = document.getElementById("wa-message-preview")?.textContent || "";
    if (!text) return;
    const tempTextArea = document.createElement("textarea");
    tempTextArea.value = text;
    tempTextArea.setAttribute("readonly", "");
    tempTextArea.style.position = "absolute";
    tempTextArea.style.left = "-9999px";
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    try {
        document.execCommand("copy");
        showToast("Teks pesanan berhasil disalin ke clipboard!");
    } catch (err) {
        showToast("Gagal menyalin teks secara otomatis.");
    }
    document.body.removeChild(tempTextArea);
}

function setCrudImageValue(srcValue, isUrlInput = false) {
    const cleanVal = (srcValue || "").trim();
    const prodImgEl = document.getElementById("crud-prod-image");
    const urlImgEl = document.getElementById("crud-image-url");
    if (prodImgEl) prodImgEl.value = cleanVal;
    if (!isUrlInput && urlImgEl) {
        urlImgEl.value = cleanVal.startsWith("data:") ? "" : cleanVal;
    }
    updateCrudImagePreview(cleanVal);
}

function updateCrudImagePreview(srcVal) {
    const imgEl = document.getElementById("crud-image-preview-img");
    const placeholderEl = document.getElementById("crud-image-placeholder");
    const statusLabel = document.getElementById("crud-image-status-label");

    if (srcVal) {
        if (imgEl) {
            imgEl.src = srcVal;
            imgEl.classList.remove("hidden");
        }
        placeholderEl?.classList.add("hidden");
    } else {
        if (imgEl) {
            imgEl.src = "";
            imgEl.classList.add("hidden");
        }
        placeholderEl?.classList.remove("hidden");
        if (statusLabel) statusLabel.textContent = "Slot Ilustrasi Default";
    }
}

function handleCrudPreviewImgError() {
    const imgEl = document.getElementById("crud-image-preview-img");
    const placeholderEl = document.getElementById("crud-image-placeholder");
    const statusLabel = document.getElementById("crud-image-status-label");
    imgEl?.classList.add("hidden");
    placeholderEl?.classList.remove("hidden");
    if (statusLabel) statusLabel.textContent = "URL/Gambar tidak valid • Pakai default";
}

function handleCrudUrlInput(urlVal) {
    setCrudImageValue(urlVal, true);
}

function handleCrudFileSelect(event) {
    const file = event.target.files && event.target.files[0];
    if (file) processCrudImageFile(file);
    event.target.value = "";
}

function handleCrudDragOver(event) {
    event.preventDefault();
    document.getElementById("crud-dropzone")?.classList.add("dropzone-active");
}

function handleCrudDragLeave(event) {
    event.preventDefault();
    document.getElementById("crud-dropzone")?.classList.remove("dropzone-active");
}

function handleCrudDrop(event) {
    event.preventDefault();
    document.getElementById("crud-dropzone")?.classList.remove("dropzone-active");
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) processCrudImageFile(file);
}

function processCrudImageFile(file) {
    const errorBox = document.getElementById("crud-error-box");
    const errorText = document.getElementById("crud-error-text");

    if (!file.type.startsWith("image/")) {
        if (errorText) errorText.textContent = "File harus berupa gambar (JPG, PNG, WEBP, atau GIF).";
        errorBox?.classList.remove("hidden");
        return;
    }

    const maxBytes = 1.5 * 1024 * 1024;
    if (file.size > maxBytes) {
        if (errorText) errorText.textContent = "Ukuran gambar maksimal 1.5 MB agar penyimpanan browser tetap ringan.";
        errorBox?.classList.remove("hidden");
        return;
    }

    errorBox?.classList.add("hidden");
    const reader = new FileReader();
    reader.onload = function(e) {
        setCrudImageValue(e.target.result, false);
        showToast(`Foto "${file.name}" siap dipasang pada slot kerudung.`);
    };
    reader.onerror = function() {
        if (errorText) errorText.textContent = "Gagal membaca file gambar. Coba pilih file lain.";
        errorBox?.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
}

function applySampleHijabImage(presetKey) {
    const presetSrc = SAMPLE_HIJAB_PRESETS[presetKey];
    if (!presetSrc) return;
    document.getElementById("crud-error-box")?.classList.add("hidden");
    setCrudImageValue(presetSrc, false);
    showToast("Sampel foto kerudung diterapkan ke slot pratinjau.");
}

function clearCrudProductImage() {
    const fileEl = document.getElementById("crud-image-file");
    if (fileEl) fileEl.value = "";
    setCrudImageValue("", false);
    showToast("Gambar dihapus, kembali ke slot default.");
}

function openProductCrudModal(productId = null) {
    const modal = document.getElementById("crud-product-modal");
    const errorBox = document.getElementById("crud-error-box");
    const colorList = document.getElementById("crud-color-list");
    if (!modal || !colorList) return;

    errorBox?.classList.add("hidden");
    colorList.innerHTML = "";

    const titleEl = document.getElementById("crud-modal-title");
    const subEl = document.getElementById("crud-modal-subtitle");
    const iconEl = document.getElementById("crud-modal-icon");
    const submitBtn = document.getElementById("crud-submit-btn");

    if (productId) {
        const prod = products.find(p => p.id === productId);
        if (!prod) return;

        if (titleEl) titleEl.textContent = "Edit Detail Kerudung";
        if (subEl) subEl.textContent = `Perbarui foto, informasi, harga, stok, atau varian warna "${prod.name}"`;
        if (iconEl) iconEl.className = "fa-solid fa-pen-to-square";
        if (submitBtn) submitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i><span>Simpan Perubahan</span>`;

        document.getElementById("crud-prod-id").value = prod.id;
        document.getElementById("crud-prod-name").value = prod.name;
        document.getElementById("crud-prod-category").value = prod.category;
        document.getElementById("crud-prod-material").value = prod.material;
        document.getElementById("crud-prod-badge").value = prod.badge || "";
        document.getElementById("crud-prod-price").value = prod.price;
        document.getElementById("crud-prod-stock").value = prod.stock;
        document.getElementById("crud-prod-desc").value = prod.description;
        setCrudImageValue(prod.image || "", false);

        prod.colors.forEach(c => addCrudColorRow(c.name, c.hex));
    } else {
        if (titleEl) titleEl.textContent = "Tambah Kerudung Baru";
        if (subEl) subEl.textContent = "Lengkapi foto, detail produk kerudung beserta varian warnanya";
        if (iconEl) iconEl.className = "fa-solid fa-plus";
        if (submitBtn) submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i><span>Tambahkan ke Katalog</span>`;

        document.getElementById("crud-product-form")?.reset();
        document.getElementById("crud-prod-id").value = "";
        document.getElementById("crud-prod-price").value = 35000;
        document.getElementById("crud-prod-stock").value = 15;
        setCrudImageValue("", false);

        addCrudColorRow("Dusty Pink", "#D8A7B1");
        addCrudColorRow("Warm Cream", "#F2E9DC");
    }

    modal.classList.remove("hidden");
}

function closeProductCrudModal() {
    document.getElementById("crud-product-modal")?.classList.add("hidden");
}

function addCrudColorRow(colorName = "", colorHex = "#D8A7B1") {
    const container = document.getElementById("crud-color-list");
    if (!container) return;
    const row = document.createElement("div");
    row.className = "crud-color-row flex items-center gap-2.5 bg-white p-2 rounded-xl border border-vellora-sand";
    row.innerHTML = `
        <input type="color" value="${escapeAttr(colorHex)}" class="crud-color-hex w-9 h-9 rounded-lg border border-vellora-sand cursor-pointer shrink-0" title="Pilih Kode Warna">
        <input type="text" value="${escapeAttr(colorName)}" placeholder="Nama Warna (misal: Dusty Pink)" required
            class="crud-color-name flex-1 px-3 py-1.5 rounded-lg bg-vellora-cream border border-vellora-sand text-xs font-medium focus:outline-none focus:border-vellora-pinkDark">
        <button type="button" onclick="removeCrudColorRow(this)" title="Hapus Varian Warna"
            class="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition flex items-center justify-center text-xs shrink-0">
            <i class="fa-solid fa-trash-can"></i>
        </button>
    `;
    container.appendChild(row);
}

function removeCrudColorRow(btn) {
    const container = document.getElementById("crud-color-list");
    if (!container) return;
    if (container.querySelectorAll(".crud-color-row").length <= 1) {
        showToast("Minimal harus tersedia 1 varian warna kerudung.");
        return;
    }
    btn.closest(".crud-color-row")?.remove();
}

function handleSaveProductCrud(event) {
    event.preventDefault();
    const errorBox = document.getElementById("crud-error-box");
    const errorText = document.getElementById("crud-error-text");

    const editId = (document.getElementById("crud-prod-id")?.value || "").trim();
    const image = (document.getElementById("crud-prod-image")?.value || "").trim();
    const name = (document.getElementById("crud-prod-name")?.value || "").trim();
    const category = document.getElementById("crud-prod-category")?.value || "Pashmina";
    const material = (document.getElementById("crud-prod-material")?.value || "").trim();
    const badge = document.getElementById("crud-prod-badge")?.value || "";
    const price = Math.max(1000, parseInt(document.getElementById("crud-prod-price")?.value, 10) || 0);
    const stock = Math.max(0, parseInt(document.getElementById("crud-prod-stock")?.value, 10) || 0);
    const description = (document.getElementById("crud-prod-desc")?.value || "").trim();

    const colorRows = document.querySelectorAll("#crud-color-list .crud-color-row");
    const colors = [];
    colorRows.forEach(row => {
        const cName = (row.querySelector(".crud-color-name")?.value || "").trim();
        const cHex = row.querySelector(".crud-color-hex")?.value || "#D8A7B1";
        if (cName) {
            colors.push({ name: cName, hex: cHex });
        }
    });

    if (!name || !material || !description || colors.length === 0) {
        if (errorText) errorText.textContent = "Mohon lengkapi Nama, Bahan, Deskripsi, dan minimal 1 Varian Warna.";
        errorBox?.classList.remove("hidden");
        return;
    }

    errorBox?.classList.add("hidden");

    if (editId) {
        const idx = products.findIndex(p => p.id === editId);
        if (idx !== -1) {
            const prevSelected = products[idx].selectedColorIndex || 0;
            products[idx] = {
                ...products[idx],
                name,
                category,
                material,
                badge,
                price,
                stock,
                image,
                description,
                colors,
                selectedColorIndex: prevSelected < colors.length ? prevSelected : 0
            };
            showToast(`Produk "${name}" berhasil diperbarui!`);
        }
    } else {
        const newProduct = {
            id: "prod-" + Date.now(),
            name,
            category,
            material,
            badge,
            price,
            stock,
            image,
            description,
            colors,
            selectedColorIndex: 0
        };
        products.unshift(newProduct);
        showToast(`Kerudung baru "${name}" berhasil ditambahkan!`);
    }

    saveProductsToStorage();
    closeProductCrudModal();
    renderCatalog();
    renderAdminPanel();
}

function openDeleteProductConfirm(productId) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const iconWrap = document.getElementById("confirm-dialog-icon-wrap");
    const iconEl = document.getElementById("confirm-dialog-icon");
    const titleEl = document.getElementById("confirm-dialog-title");
    const msgEl = document.getElementById("confirm-dialog-message");
    const actionBtn = document.getElementById("confirm-dialog-action-btn");

    if (iconWrap) iconWrap.className = "w-14 h-14 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center text-2xl";
    if (iconEl) iconEl.className = "fa-regular fa-trash-can";
    if (titleEl) titleEl.textContent = `Hapus "${prod.name}"?`;
    if (msgEl) msgEl.textContent = "Produk kerudung ini akan dihapus dari daftar admin dan etalase pelanggan secara real-time.";

    if (actionBtn) {
        actionBtn.className = "flex-1 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition";
        actionBtn.textContent = "Ya, Hapus Produk";
    }

    pendingConfirmCallback = () => {
        products = products.filter(p => p.id !== productId);
        saveProductsToStorage();
        renderCatalog();
        renderAdminPanel();
        showToast(`Produk "${prod.name}" telah dihapus.`);
    };

    document.getElementById("confirm-dialog-modal")?.classList.remove("hidden");
}

function openResetConfirmModal() {
    const iconWrap = document.getElementById("confirm-dialog-icon-wrap");
    const iconEl = document.getElementById("confirm-dialog-icon");
    const titleEl = document.getElementById("confirm-dialog-title");
    const msgEl = document.getElementById("confirm-dialog-message");
    const actionBtn = document.getElementById("confirm-dialog-action-btn");

    if (iconWrap) iconWrap.className = "w-14 h-14 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl";
    if (iconEl) iconEl.className = "fa-solid fa-rotate-left";
    if (titleEl) titleEl.textContent = "Reset ke Data Katalog Awal?";
    if (msgEl) msgEl.textContent = "Semua perubahan CRUD produk dan pesanan akan dikembalikan ke data awal Vellora & Co.";

    if (actionBtn) {
        actionBtn.className = "flex-1 py-2.5 rounded-full bg-vellora-dark hover:bg-vellora-pinkDark text-white text-sm font-semibold shadow-sm transition";
        actionBtn.textContent = "Ya, Reset Data";
    }

    pendingConfirmCallback = () => {
        products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
        orders = JSON.parse(JSON.stringify(DEFAULT_ORDERS));
        saveProductsToStorage();
        saveOrdersToStorage();
        renderCatalog();
        renderAdminPanel();
        showToast("Data katalog & pesanan berhasil dikembalikan ke awal.");
    };

    document.getElementById("confirm-dialog-modal")?.classList.remove("hidden");
}

function closeConfirmDialog() {
    document.getElementById("confirm-dialog-modal")?.classList.add("hidden");
    pendingConfirmCallback = null;
}

document.getElementById("confirm-dialog-action-btn")?.addEventListener("click", () => {
    if (typeof pendingConfirmCallback === "function") {
        pendingConfirmCallback();
    }
    closeConfirmDialog();
});

function renderAdminPanel() {
    const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const pendingCount = orders.filter(o => o.status === "Menunggu Konfirmasi").length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

    const elTotalProd = document.getElementById("stat-total-products");
    const elTotalStock = document.getElementById("stat-total-stock");
    const elPendingOrders = document.getElementById("stat-pending-orders");
    const elTotalRev = document.getElementById("stat-total-revenue");
    const elAdminBadge = document.getElementById("admin-order-badge");
    const elMobBadge = document.getElementById("mobile-admin-badge");
    const elTabCount = document.getElementById("tab-orders-count");

    if (elTotalProd) elTotalProd.textContent = products.length + " Model";
    if (elTotalStock) elTotalStock.textContent = totalStockUnits + " pcs";
    if (elPendingOrders) elPendingOrders.textContent = pendingCount;
    if (elTotalRev) elTotalRev.textContent = formatRupiah(totalRevenue);
    if (elAdminBadge) elAdminBadge.textContent = orders.length;
    if (elMobBadge) elMobBadge.textContent = orders.length;
    if (elTabCount) elTabCount.textContent = orders.length;
    syncAdminWhatsappSettingInput();

    const searchAdmin = (document.getElementById("admin-prod-search")?.value || "").toLowerCase().trim();
    const catAdmin = document.getElementById("admin-prod-cat-filter")?.value || "Semua";

    const filteredAdminProducts = products.filter(p => {
        const matchCat = catAdmin === "Semua" || p.category === catAdmin;
        const matchSearch = (p.name || "").toLowerCase().includes(searchAdmin) ||
            (p.material || "").toLowerCase().includes(searchAdmin);
        return matchCat && matchSearch;
    });

    const tableBody = document.getElementById("admin-product-table");
    if (tableBody) {
        if (filteredAdminProducts.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="py-10 text-center text-sm text-vellora-muted">
                        Tidak ada barang kerudung yang cocok dengan filter pencarian.
                    </td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = filteredAdminProducts.map(p => {
                const isOut = p.stock <= 0;
                const isLow = p.stock > 0 && p.stock <= 5;
                const firstColor = p.colors[0] || { name: "Dusty Pink", hex: "#D8A7B1" };
                const stockInputColor = isOut
                    ? "border-red-300 bg-red-50 text-red-700"
                    : (isLow ? "border-amber-300 bg-amber-50 text-amber-800" : "border-vellora-sand bg-vellora-cream text-vellora-dark");

                const colorDots = p.colors.map(c => `
                    <span title="${escapeAttr(c.name)}" style="background-color: ${escapeAttr(c.hex)};" class="w-4 h-4 rounded-full border border-black/15 inline-block"></span>
                `).join("");

                const thumbSlotHTML = p.image ? `
                    <div class="w-12 aspect-[4/5] rounded-xl overflow-hidden border border-vellora-sand bg-vellora-cream flex items-center justify-center relative">
                        <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}"
                            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                            class="w-full h-full object-cover">
                        <div class="hidden w-full h-full flex items-center justify-center" style="background-color: ${firstColor.hex}33;">
                            <span class="w-5 h-5 rounded-full border border-black/15" style="background-color: ${firstColor.hex};"></span>
                        </div>
                    </div>
                ` : `
                    <div class="w-12 aspect-[4/5] rounded-xl border border-dashed border-vellora-sand bg-vellora-beige/70 flex flex-col items-center justify-center p-1 text-center" title="Belum ada foto unggahan • Ilustrasi ${escapeAttr(firstColor.name)}">
                        <span class="w-5 h-5 rounded-full border border-black/15 shadow-2xs" style="background-color: ${firstColor.hex};"></span>
                        <span class="text-[9px] font-semibold text-vellora-muted mt-1 leading-none">Slot</span>
                    </div>
                `;

                return `
                <tr class="hover:bg-vellora-cream/70 transition">
                    <td class="py-3.5 px-3">${thumbSlotHTML}</td>
                    <td class="py-3.5 px-3">
                        <div class="flex items-center gap-2">
                            <p class="font-bold text-vellora-dark">${p.name}</p>
                            ${p.badge ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-vellora-pinkLight text-vellora-pinkDark">${p.badge}</span>` : ''}
                        </div>
                        <p class="text-[11px] text-vellora-muted line-clamp-1 max-w-xs mt-0.5">${p.description}</p>
                    </td>
                    <td class="py-3.5 px-3">
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-vellora-beige text-vellora-dark">${p.category}</span>
                        <span class="block text-xs text-vellora-muted mt-1">${p.material}</span>
                    </td>
                    <td class="py-3.5 px-3">
                        <div class="flex flex-wrap items-center gap-1 max-w-[110px]">${colorDots}</div>
                        <span class="text-[10px] text-vellora-muted">${p.colors.length} warna</span>
                    </td>
                    <td class="py-3.5 px-3 font-bold text-vellora-dark whitespace-nowrap">${formatRupiah(p.price)}</td>
                    <td class="py-3.5 px-3">
                        <div class="flex items-center justify-center gap-1">
                            <button type="button" onclick="adminAdjustStock('${p.id}', -1)" title="Kurangi Stok"
                                class="w-7 h-7 rounded-lg bg-vellora-beige hover:bg-vellora-sand text-xs font-bold transition">-</button>
                            <input type="number" min="0" value="${p.stock}"
                                onchange="adminUpdateProductStock('${p.id}', this.value)"
                                class="w-12 px-1.5 py-1 rounded-lg border text-xs font-bold text-center ${stockInputColor}">
                            <button type="button" onclick="adminAdjustStock('${p.id}', 1)" title="Tambah Stok"
                                class="w-7 h-7 rounded-lg bg-vellora-beige hover:bg-vellora-sand text-xs font-bold transition">+</button>
                        </div>
                    </td>
                    <td class="py-3.5 px-3">
                        <button type="button" onclick="adminToggleStockStatus('${p.id}')" title="Klik untuk ubah status Tersedia/Habis"
                            class="px-3 py-1 rounded-full text-[11px] font-bold transition whitespace-nowrap ${
                                isOut
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : (isLow ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200')
                            }">
                            ${isOut ? 'Stok Habis' : (isLow ? 'Menipis' : 'Tersedia')}
                        </button>
                    </td>
                    <td class="py-3.5 px-3 text-right whitespace-nowrap">
                        <div class="inline-flex items-center gap-1.5">
                            <button type="button" onclick="openProductCrudModal('${p.id}')" title="Edit Detail Produk"
                                class="px-3 py-1.5 rounded-full bg-vellora-beige hover:bg-vellora-dark text-vellora-dark hover:text-white text-xs font-semibold transition flex items-center gap-1.5">
                                <i class="fa-solid fa-pen-to-square text-[11px]"></i>
                                <span>Edit</span>
                            </button>
                            <button type="button" onclick="openDeleteProductConfirm('${p.id}')" title="Hapus Produk"
                                class="px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition flex items-center gap-1.5">
                                <i class="fa-regular fa-trash-can text-[11px]"></i>
                                <span>Hapus</span>
                            </button>
                        </div>
                    </td>
                </tr>
                `;
            }).join("");
        }
    }

    const filterStatus = document.getElementById("admin-order-filter")?.value || "Semua";
    const filteredOrders = filterStatus === "Semua" ? orders : orders.filter(o => o.status === filterStatus);
    const ordersList = document.getElementById("admin-orders-list");
    if (!ordersList) return;

    if (filteredOrders.length === 0) {
        ordersList.innerHTML = `<p class="col-span-full text-sm text-vellora-muted text-center py-8">Tidak ada pesanan dengan status "${filterStatus}".</p>`;
        return;
    }

    ordersList.innerHTML = filteredOrders.map(o => {
        const waClean = normalizeWhatsappNumber(o.customerWa);
        const waFollowupMsg = encodeURIComponent(`Halo Kak *${o.customerName}*, terima kasih telah memesan *${o.productName} (${o.color})* di *Vellora & Co* (${o.id}). Pesanan Kakak saat ini berstatus: *${o.status}*.`);

        return `
        <div class="p-4 rounded-2xl bg-vellora-cream border border-vellora-sand space-y-2.5 flex flex-col justify-between">
            <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-vellora-pinkDark">${o.id} • ${o.time}</span>
                    <div class="flex items-center gap-1.5">
                        <select onchange="adminUpdateOrderStatus('${o.id}', this.value)"
                            class="text-xs font-semibold px-2.5 py-1 rounded-full border border-vellora-sand bg-white focus:outline-none">
                            <option value="Menunggu Konfirmasi" ${o.status === 'Menunggu Konfirmasi' ? 'selected' : ''}>Menunggu Konfirmasi</option>
                            <option value="Diproses" ${o.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                            <option value="Dikirim" ${o.status === 'Dikirim' ? 'selected' : ''}>Dikirim</option>
                            <option value="Selesai" ${o.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                        </select>
                        <button type="button" onclick="adminDeleteOrder('${o.id}')" title="Hapus Pesanan"
                            class="w-7 h-7 rounded-full text-vellora-muted hover:text-red-600 hover:bg-red-50 transition flex items-center justify-center text-xs">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>
                <div>
                    <div class="flex items-center justify-between">
                        <p class="font-bold text-sm text-vellora-dark">${o.customerName}</p>
                        <span class="text-[11px] font-medium text-green-700"><i class="fa-brands fa-whatsapp mr-1"></i>${o.customerWa || '-'}</span>
                    </div>
                    <p class="text-xs text-vellora-dark mt-0.5 font-medium">${o.productName} (${o.color}) × ${o.qty} pcs</p>
                    <p class="text-[11px] text-vellora-muted mt-1"><i class="fa-solid fa-location-dot mr-1"></i>${o.address}</p>
                </div>
            </div>
            <div class="pt-2.5 border-t border-vellora-sand/60 flex justify-between items-center text-xs">
                <div>
                    <span class="text-vellora-muted">Total: </span>
                    <span class="font-bold text-vellora-dark">${formatRupiah(o.total)}</span>
                </div>
                ${waClean ? `
                <a href="https://wa.me/${waClean}?text=${waFollowupMsg}" target="_blank" rel="noopener noreferrer"
                    class="px-3 py-1 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold text-[11px] transition flex items-center gap-1.5">
                    <i class="fa-brands fa-whatsapp"></i>
                    <span>Chat Pembeli</span>
                </a>` : ''}
            </div>
        </div>
        `;
    }).join("");
}

function adminAdjustStock(productId, delta) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    product.stock = Math.max(0, product.stock + delta);
    saveProductsToStorage();
    renderCatalog();
    renderAdminPanel();
}

function adminUpdateProductStock(productId, value) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    product.stock = Math.max(0, parseInt(value, 10) || 0);
    saveProductsToStorage();
    renderCatalog();
    renderAdminPanel();
    showToast(`Stok ${product.name} diperbarui menjadi ${product.stock} pcs.`);
}

function adminToggleStockStatus(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    product.stock = product.stock > 0 ? 0 : 10;
    saveProductsToStorage();
    renderCatalog();
    renderAdminPanel();
    showToast(`Status stok ${product.name} diubah menjadi ${product.stock > 0 ? 'Tersedia' : 'Stok Habis'}.`);
}

function adminUpdateOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        saveOrdersToStorage();
        renderAdminPanel();
        showToast(`Status pesanan ${orderId} diubah: ${newStatus}`);
    }
}

function adminDeleteOrder(orderId) {
    orders = orders.filter(o => o.id !== orderId);
    saveOrdersToStorage();
    renderAdminPanel();
    showToast(`Pesanan ${orderId} dihapus dari daftar.`);
}

function toggleMobileMenu() {
    document.getElementById("mobile-menu")?.classList.toggle("hidden");
}

let toastTimeout;
function showToast(message) {
    const toast = document.getElementById("toast-notification");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add("hidden");
    }, 3000);
}

window.onload = function() {
    updateAdminNavUI();
    syncAdminWhatsappSettingInput();
    renderCatalog();
    renderAdminPanel();
};