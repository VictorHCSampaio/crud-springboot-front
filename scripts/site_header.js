/**
 * Cabeçalho compartilhado da loja (topbar + ações).
 * Injeta o conteúdo em <div id="siteHeader"></div>.
 *
 * Uso: renderSiteHeader({ search: true });  // após incluir auth_service e cart_service
 */
function renderSiteHeader(options = {}) {
    const mount = document.getElementById("siteHeader");
    if (!mount) return;

    const showSearch = options.search !== false;
    const query = new URLSearchParams(window.location.search).get("q") || "";

    mount.innerHTML = `
        <header class="site-header">
            <div class="site-topbar">
                <a href="loja.html" class="site-brand">
                    <img src="images/logo.jpg" width="50px"/>
                </a>
                ${showSearch ? `
                <form class="site-search" id="siteSearchForm" role="search">
                    <input type="search" id="siteSearchInput" placeholder="Buscar produtos, marcas..."
                           aria-label="Buscar" value="${escapeAttr(query)}">
                    <button type="submit" aria-label="Buscar"><i class="fas fa-search"></i></button>
                </form>` : ""}
                <div class="site-actions" id="siteActions">
                    <a href="carrinho.html" class="site-action" aria-label="Carrinho">
                        <i class="fas fa-shopping-cart"></i>
                        <span>Carrinho</span>
                        <span class="cart-badge" id="cartBadge">0</span>
                    </a>
                </div>
            </div>
        </header>
    `;

    const badge = document.getElementById("cartBadge");
    if (badge && typeof cartCount === "function") {
        badge.textContent = String(cartCount());
    }

    const searchForm = document.getElementById("siteSearchForm");
    if (searchForm) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const term = document.getElementById("siteSearchInput").value.trim();
            window.location.href = term ? `loja.html?q=${encodeURIComponent(term)}` : "loja.html";
        });
    }

    setupSiteActions();
}

async function setupSiteActions() {
    const actions = document.getElementById("siteActions");
    if (!actions) return;

    if (typeof hasFullAuth !== "function" || !hasFullAuth()) {
        const login = document.createElement("a");
        login.href = "login.html";
        login.className = "site-action";
        login.innerHTML = '<i class="fas fa-user"></i> <span>Entrar</span>';
        actions.appendChild(login);
        return;
    }

    const pedidos = document.createElement("a");
    pedidos.href = "meus-pedidos.html";
    pedidos.className = "site-action";
    pedidos.innerHTML = '<i class="fas fa-receipt"></i> <span>Meus pedidos</span>';
    actions.appendChild(pedidos);

    let me = null;
    try {
        me = await refreshAuthProfile();
    } catch (e) {
        me = null;
    }

    if (me && me.role === "ADMIN") {
        const admin = document.createElement("a");
        admin.href = "index.html";
        admin.className = "site-action";
        admin.innerHTML = '<i class="fas fa-cog"></i> <span>Admin</span>';
        actions.appendChild(admin);
    }

    const logout = document.createElement("button");
    logout.type = "button";
    logout.className = "site-action";
    logout.innerHTML = '<i class="fas fa-sign-out-alt"></i> <span>Sair</span>';
    logout.addEventListener("click", async () => {
        try {
            await signout();
        } catch (e) {
            console.error(e);
        }
        clearAuthState();
        window.location.href = "loja.html";
    });
    actions.appendChild(logout);
}

function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (badge && typeof cartCount === "function") {
        badge.textContent = String(cartCount());
    }
}

function escapeAttr(text) {
    return String(text).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}
