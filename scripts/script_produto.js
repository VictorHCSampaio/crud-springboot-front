const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const message = document.getElementById("productMessage");
const detail = document.getElementById("productDetail");

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function specRow(label, value) {
    if (value === undefined || value === null || value === "") return "";
    return `<li><span class="spec-label">${label}</span><span class="spec-value">${escapeHtml(value)}</span></li>`;
}

async function loadProduct() {
    if (!productId) {
        message.textContent = "Produto inválido.";
        return;
    }

    try {
        const response = await apiFetch(`/loja/produtos/${productId}`);
        if (!response.ok) {
            message.textContent = "Produto não encontrado.";
            return;
        }
        const p = await response.json();
        const stock = Number(p.qtdEstoque ?? p.qtd_estoque ?? 0);
        const inStock = stock > 0;
        const initial = escapeHtml((p.marca || p.descricao || "?").trim().charAt(0).toUpperCase());
        const installment = installmentText(p.preco);

        detail.innerHTML = `
            <div class="product-detail-thumb">
                ${p.imagemUrl
                    ? `<img src="${p.imagemUrl}" alt="${escapeHtml(p.descricao || "Produto")}">`
                    : `<span>${initial}</span>`}
            </div>
            <div class="product-detail-info">
                <p class="product-detail-brand">${escapeHtml(p.marca || "Produto")}</p>
                <h2>${escapeHtml(p.descricao || "Produto")}</h2>
                <p class="product-stock ${inStock ? "in" : "out"}">${inStock ? "Em estoque" : "Indisponível"}</p>
                <p class="product-detail-price">${formatBRL(p.preco)} <span class="pix" style="font-size:0.9rem;color:var(--text-light);font-weight:600;">no PIX</span></p>
                <p class="product-installment">${installment}</p>

                <ul class="product-specs">
                    ${specRow("Categoria", p.categoria)}
                    ${specRow("Marca", p.marca)}
                    ${specRow("Cor", p.cor)}
                    ${specRow("Tipo", p.tipo)}
                    ${specRow("Estoque", stock)}
                </ul>

                <div class="product-buy-row">
                    <div class="form-group">
                        <label for="qty">Quantidade</label>
                        <input id="qty" type="number" min="1" max="${stock || 1}" value="1">
                    </div>
                    <button type="button" id="addBtn" class="btn btn-primary" ${inStock ? "" : "disabled"}>
                        <i class="fas fa-cart-plus"></i> Adicionar ao carrinho
                    </button>
                </div>
            </div>
        `;

        document.getElementById("addBtn")?.addEventListener("click", () => {
            const qty = Number(document.getElementById("qty").value) || 1;
            addToCart(p, qty);
            updateCartBadge();
            message.textContent = "Adicionado ao carrinho.";
            message.classList.add("success-message");
        });
    } catch (e) {
        message.textContent = "Backend indisponível.";
    }
}

loadProduct();
