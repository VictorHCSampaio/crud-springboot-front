const CART_KEY = "loja_carrinho";

function getCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existing = cart.find((item) => item.produtoId === product.id);
    if (existing) {
        existing.quantidade += quantity;
    } else {
        cart.push({
            produtoId: product.id,
            descricao: product.descricao,
            preco: product.preco,
            quantidade: quantity
        });
    }
    saveCart(cart);
    return cart;
}

function updateCartQuantity(produtoId, quantidade) {
    let cart = getCart();
    cart = cart
        .map((item) => {
            if (item.produtoId === produtoId) {
                return { ...item, quantidade };
            }
            return item;
        })
        .filter((item) => item.quantidade > 0);
    saveCart(cart);
    return cart;
}

function removeFromCart(produtoId) {
    const cart = getCart().filter((item) => item.produtoId !== produtoId);
    saveCart(cart);
    return cart;
}

function clearCart() {
    localStorage.removeItem(CART_KEY);
}

function cartCount() {
    return getCart().reduce((sum, item) => sum + item.quantidade, 0);
}

function cartTotal() {
    return getCart().reduce((sum, item) => sum + item.preco * item.quantidade, 0);
}

function formatBRL(value) {
    return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Calcula o parcelamento a partir do preço real (sem descontos fictícios).
 * Até 10x, respeitando parcela mínima de R$ 5,00.
 * Retorna string vazia quando não vale a pena parcelar.
 */
function installmentText(preco) {
    const price = Number(preco) || 0;
    if (price <= 0) return "";
    const maxParcelas = Math.min(10, Math.floor(price / 5));
    if (maxParcelas < 2) return "";
    return `em até ${maxParcelas}x de ${formatBRL(price / maxParcelas)} sem juros`;
}
