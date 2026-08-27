const message = document.getElementById("usersMessage");
const table = document.getElementById("usersTable");

async function init() {
    const ok = await requireAdmin();
    if (!ok) return;
    await loadUsers();
}

async function loadUsers() {
    try {
        const response = await apiFetch("/admin/users");
        if (!response.ok) {
            message.textContent = "Não foi possível listar usuários.";
            return;
        }
        const users = await response.json();
        table.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Usuário</th>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Role</th>
                        <th>Ativo</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map((u) => `
                        <tr>
                            <td>${u.id}</td>
                            <td>${u.username}</td>
                            <td>${u.nome}</td>
                            <td>${u.email}</td>
                            <td><span class="badge ${u.role === "ADMIN" ? "badge-info" : "badge-success"}">${u.role}</span></td>
                            <td>${u.enabled ? "Sim" : "Não"}</td>
                            <td>
                                <button type="button" class="btn btn-secondary" data-id="${u.id}" data-role="${u.role === "ADMIN" ? "USER" : "ADMIN"}">
                                    Tornar ${u.role === "ADMIN" ? "USER" : "ADMIN"}
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;

        table.querySelectorAll("button[data-id]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const id = btn.getAttribute("data-id");
                const role = btn.getAttribute("data-role");
                await updateRole(id, role);
            });
        });
    } catch (e) {
        message.textContent = "Backend indisponível.";
    }
}

async function updateRole(id, role) {
    message.textContent = "";
    message.classList.remove("success-message");
    try {
        const response = await apiFetch(`/admin/users/${id}/role`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role })
        });
        if (!response.ok) {
            const text = await response.text();
            message.textContent = text || "Falha ao atualizar role.";
            return;
        }
        message.textContent = "Role atualizada.";
        message.classList.add("success-message");
        await loadUsers();
    } catch (e) {
        message.textContent = "Backend indisponível.";
    }
}

init();
