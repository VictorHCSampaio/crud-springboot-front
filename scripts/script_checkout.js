const summary = document.getElementById("checkoutSummary");
const message = document.getElementById("checkoutMessage");
const payBtn = document.getElementById("payBtn");

function renderSummary() {
    const cart = getCart();
    if (!cart.length) {
        summary.innerHTML = "<p class='store-empty'>Carrinho vazio.</p>";
        payBtn.disabled = true;
        return;
    }

    summary.innerHTML = `
        <ul class="checkout-list">
            ${cart.map((item) => `
                <li>${item.quantidade}x ${item.descricao} — ${formatBRL(item.preco * item.quantidade)}</li>
            `).join("")}
        </ul>
        <p class="product-price">Total: ${formatBRL(cartTotal())}</p>
    `;
}

payBtn.addEventListener("click", async () => {
    const cart = getCart();
    if (!cart.length) {
        return;
    }

    message.textContent = "";
    message.classList.remove("success-message");
    payBtn.disabled = true;
    payBtn.textContent = "Criando pagamento...";

    const payload = {
        itens: cart.map((item) => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade
        }))
    };

    try {
        const response = await apiFetch("/checkout/criar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.status === 401 || response.status === 403) {
            window.location.href = "login.html?redirect=checkout.html";
            return;
        }

        if (!response.ok) {
            const text = await response.text();
            message.textContent = text || "Não foi possível iniciar o pagamento.";
            return;
        }

        const data = await response.json();
        const url = data.sandboxInitPoint || data.initPoint;
        if (!url) {
            message.textContent = "Preferência criada, mas sem URL de pagamento.";
            return;
        }

        clearCart();
        window.location.href = url;
    } catch (e) {
        message.textContent = "Backend indisponível.";
    } finally {
        payBtn.disabled = false;
        payBtn.innerHTML = '<i class="fas fa-lock"></i> Pagar com Mercado Pago';
    }
});

renderSummary();
