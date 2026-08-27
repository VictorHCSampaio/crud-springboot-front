const list = document.getElementById("ordersList");
const message = document.getElementById("ordersMessage");

function statusBadge(status) {
    const map = {
        PAID: "badge-success",
        PENDING: "badge-warning",
        CANCELLED: "badge-danger",
        FAILED: "badge-danger"
    };
    return `<span class="badge ${map[status] || "badge-info"}">${status}</span>`;
}

async function loadOrders() {
    try {
        const response = await apiFetch("/pedidos/meus");
        if (response.status === 401 || response.status === 403) {
            window.location.href = "login.html?redirect=meus-pedidos.html";
            return;
        }
        if (!response.ok) {
            message.textContent = "Não foi possível carregar os pedidos.";
            return;
        }
        const orders = await response.json();
        if (!orders.length) {
            list.innerHTML = "<p class='store-empty'>Você ainda não tem pedidos.</p>";
            return;
        }

        list.innerHTML = `
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th>Criado em</th>
                            <th>Itens</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map((o) => `
                            <tr>
                                <td>#${o.id}</td>
                                <td>${statusBadge(o.status)}</td>
                                <td>${formatBRL(o.total)}</td>
                                <td>${o.criadoEm ? new Date(o.criadoEm).toLocaleString("pt-BR") : "-"}</td>
                                <td>${(o.itens || []).map((i) => `${i.quantidade}x ${i.descricao}`).join(", ")}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    } catch (e) {
        message.textContent = "Backend indisponível.";
    }
}

loadOrders();
