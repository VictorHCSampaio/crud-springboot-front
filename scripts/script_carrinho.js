const content = document.getElementById("cartContent");
const actions = document.getElementById("cartActions");
const totalEl = document.getElementById("cartTotal");

function renderCart() {
    const cart = getCart();
    if (!cart.length) {
        content.innerHTML = "<p class='store-empty'>Seu carrinho está vazio.</p>";
        actions.style.display = "none";
        return;
    }

    content.innerHTML = `
        <div class="table-responsive">
            <table>
                <thead>
                    <tr>
                        <th>Produto</th>
                        <th>Preço</th>
                        <th>Qtd</th>
                        <th>Subtotal</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    ${cart.map((item) => `
                        <tr>
                            <td>${item.descricao}</td>
                            <td>${formatBRL(item.preco)}</td>
                            <td>
                                <input type="number" min="1" value="${item.quantidade}" data-qty="${item.produtoId}" style="width:80px;">
                            </td>
                            <td>${formatBRL(item.preco * item.quantidade)}</td>
                            <td>
                                <button type="button" class="btn btn-danger" data-remove="${item.produtoId}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    actions.style.display = "flex";
    totalEl.textContent = `Total: ${formatBRL(cartTotal())}`;
    if (typeof updateCartBadge === "function") updateCartBadge();

    content.querySelectorAll("[data-qty]").forEach((input) => {
        input.addEventListener("change", () => {
            const id = Number(input.getAttribute("data-qty"));
            updateCartQuantity(id, Number(input.value) || 1);
            renderCart();
        });
    });

    content.querySelectorAll("[data-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
            removeFromCart(Number(btn.getAttribute("data-remove")));
            renderCart();
        });
    });
}

document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!hasFullAuth()) {
        window.location.href = "login.html?redirect=checkout.html";
        return;
    }
    window.location.href = "checkout.html";
});

renderCart();
