const grid = document.getElementById("productGrid");
const storeMessage = document.getElementById("storeMessage");
const navCategories = document.getElementById("navCategories");
const storeTitle = document.getElementById("storeTitle");

let allProducts = [];
let activeCategory = "";
const searchQuery = (new URLSearchParams(window.location.search).get("q") || "").trim().toLowerCase();

renderSiteHeader();

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

/** Estoque tolerante ao nome do campo (loja: qtdEstoque, CRUD: qtd_estoque). */
function stockOf(p) {
    return Number(p.qtdEstoque ?? p.qtd_estoque ?? 0);
}

function buildCategoryNav() {
    const cats = [...new Set(allProducts.map((p) => p.categoria).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, "pt-BR")
    );

    const makeBtn = (label, value) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nav-category" + (value === activeCategory ? " is-active" : "");
        btn.textContent = label;
        btn.addEventListener("click", () => {
            activeCategory = value;
            buildCategoryNav();
            renderProducts();
        });
        return btn;
    };

    navCategories.innerHTML = "";
    navCategories.appendChild(makeBtn("Ver tudo", ""));
    cats.forEach((c) => navCategories.appendChild(makeBtn(c, c)));
}

function filteredProducts() {
    return allProducts.filter((p) => {
        const matchesCat = !activeCategory || p.categoria === activeCategory;
        const haystack = `${p.descricao || ""} ${p.marca || ""} ${p.categoria || ""}`.toLowerCase();
        const matchesSearch = !searchQuery || haystack.includes(searchQuery);
        return matchesCat && matchesSearch;
    });
}

function productCard(p) {
    const inStock = stockOf(p) > 0;
    const initial = escapeHtml((p.marca || p.descricao || "?").trim().charAt(0).toUpperCase());
    const brand = escapeHtml(p.marca || "Produto");
    const title = escapeHtml(p.descricao || "Produto");
    const installment = installmentText(p.preco);

    return `
        <article class="product-card">
            <div class="product-thumb">
                ${p.imagemUrl
                    ? `<img class="thumb-img" src="${p.imagemUrl}" alt="${title}" loading="lazy">`
                    : `<span class="thumb-initial">${initial}</span>`}
                ${p.categoria ? `<span class="product-tag">${escapeHtml(p.categoria)}</span>` : ""}
                <button type="button" class="wishlist-btn" data-wish="${p.id}" aria-label="Favoritar">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
            <p class="product-brand">${brand}</p>
            <p class="product-title">${title}</p>
            <p class="product-stock ${inStock ? "in" : "out"}">
                ${inStock ? "Em estoque" : "Indisponível"}
            </p>
            <p class="product-price">${formatBRL(p.preco)}<span class="pix">no PIX</span></p>
            <p class="product-installment">${installment}</p>
            <div class="product-actions">
                <button type="button" class="btn btn-outline" data-add="${p.id}" ${inStock ? "" : "disabled"}>
                    <i class="fas fa-shopping-bag"></i> Comprar
                </button>
                <a class="btn btn-secondary" href="produto.html?id=${p.id}">Ver detalhes</a>
            </div>
        </article>
    `;
}

function renderProducts() {
    const list = filteredProducts();

    storeTitle.textContent = activeCategory || (searchQuery ? "Resultados da busca" : "Nossos produtos");

    if (!list.length) {
        grid.innerHTML = `<p class="store-empty">Nenhum produto encontrado${
            searchQuery ? ` para "${escapeHtml(searchQuery)}"` : ""
        }.</p>`;
        return;
    }

    grid.innerHTML = list.map(productCard).join("");

    grid.querySelectorAll("[data-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-add"));
            const product = allProducts.find((item) => item.id === id);
            if (!product) return;
            addToCart(product, 1);
            updateCartBadge();
            storeMessage.textContent = `${product.descricao || "Produto"} adicionado ao carrinho.`;
            storeMessage.classList.add("success-message");
        });
    });

    grid.querySelectorAll("[data-wish]").forEach((btn) => {
        btn.addEventListener("click", () => btn.classList.toggle("is-active"));
    });
}

async function loadProducts() {
    storeMessage.textContent = "";
    try {
        const response = await apiFetch("/loja/produtos");
        if (!response.ok) {
            storeMessage.textContent = "Não foi possível carregar os produtos.";
            return;
        }
        allProducts = await response.json();
        if (!allProducts.length) {
            grid.innerHTML = "<p class='store-empty'>Nenhum produto disponível no momento.</p>";
            return;
        }
        buildCategoryNav();
        renderProducts();
    } catch (e) {
        storeMessage.textContent = "Backend indisponível. Tente novamente.";
    }
}

loadProducts();
