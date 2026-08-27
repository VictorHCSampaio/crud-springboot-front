function clearLoading(){
    document.getElementById("loading").style.display = "none";
}

function showProducts(products){
    let tab = `<thead>
        <tr>
            <th class="cor">id</th>
            <th class="cor">Foto</th>
            <th class="cor">Descrição</th>
            <th class="cor">Preço</th>
            <th class="cor">Categoria</th>
            <th class="cor">Quantidade de estoque</th>
            <th class="cor">Fornecedor</th>
            <th class="cor">Tipo</th>
            <th class="cor">Quantidade de entrada</th>
            <th class="cor">Marca</th>
            <th class="cor">Cor</th>
            <th class="cor">Editar</th>
            <th class="cor">Remover</th>
        </tr>
    </thead><tbody>`;

    // A lista admin usa findAll() (traz ativos e inativos). O "delete" do backend é
    // soft-delete (ativo=false), então escondemos os inativos para o produto sumir
    // daqui após remover, sem perder o histórico no banco.
    const visiveis = products.filter((product) => product.ativo !== false);

    for(let product of visiveis){
        let link="confirmarDelete("+product.id+")"
        tab += `
            <tr>
                <td class="cor">${product.id}</td>
                <td class="center-img">${product.imagemUrl
                    ? `<img class="table-thumb" src="${product.imagemUrl}" alt="">`
                    : `<i class="fas fa-image" style="color:#cbd5e1;"></i>`}</td>
                <td class="cor">${product.descricao}</td>
                <td class="cor">${product.preco}</td>
                <td class="cor">${product.categoria}</td>
                <td class="cor">${product.qtd_estoque}</td>
                <td class="cor">${product.fornecedor}</td>
                <td class="cor">${product.tipo}</td>
                <td class="cor">${product.qtd_entrada}</td>
                <td class="cor">${product.marca}</td>
                <td class="cor">${product.cor}</td>
                <td class="center-img"><a href=${"edit.html?id="+product.id} class="btn btn-primary" style="padding: 0.5rem 0.75rem;"><i class="fas fa-pencil-alt"></i></a></td>          
                <td class="center-img"><button onclick=${link} class="btn btn-danger" style="padding: 0.5rem 0.75rem;"><i class="fas fa-trash"></i></button></td>
            </tr>
        `;
    }
    tab += `</tbody>`;
    document.getElementById("products").innerHTML = visiveis.length ? tab : "";

    if (!visiveis.length) {
        showLoadingMessage(
            products.length
                ? "Nenhum produto ativo. Os produtos removidos ficam ocultos aqui."
                : "Nenhum produto cadastrado ainda. Clique em \"Novo Produto\".",
            false
        );
    }
}

async function confirmarDelete(id) {
    if (!confirm("Tem certeza que deseja remover este produto da loja?")) {
        return;
    }
    try {
        const dados = await apiFetch(`/produto/delete/${id}`, {method: "DELETE"});
        if (!dados.ok) {
            alert(`Não foi possível remover o produto (HTTP ${dados.status}).`);
            return;
        }
        alert("Produto removido da loja (id: " + id + ").");
        listAllProducts();
    } catch (e) {
        alert("Falha de conexão ao remover o produto.");
    }
}

function showLoadingMessage(text, isError){
    const loading = document.getElementById("loading");
    if (!loading) return;
    loading.style.display = "";
    loading.textContent = text;
    loading.style.color = isError ? "var(--danger)" : "";
}

async function listAllProducts(){
    showLoadingMessage("Carregando produtos...", false);
    try {
        const dados = await apiFetch(`/produto/listall`, {method: "GET"});

        if (dados.status === 200) {
            const products = await dados.json();
            clearLoading();
            showProducts(products);
            return;
        }

        if (dados.status === 401 || dados.status === 403) {
            showLoadingMessage("Sem permissão para listar produtos. Faça login como ADMIN.", true);
            return;
        }

        showLoadingMessage(`Erro ao carregar produtos (HTTP ${dados.status}).`, true);
    } catch (e) {
        showLoadingMessage(
            "Não foi possível conectar à API. Verifique se o backend está no ar em " +
            "https://localhost:8443 e se o certificado autoassinado foi aceito no navegador.",
            true
        );
    }
}
async function consultarId(){
    const form = document.getElementById("consultarId");
    const data = new FormData(form);
        const id = data.get("id");
        const dados = await apiFetch(`/produto/list/${id}`, {method: "GET"});
        if(dados.status === 200){
                const product = await dados.json();
                showProducts([product]);
        }
}

listAllProducts();