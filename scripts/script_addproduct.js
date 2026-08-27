function clearTextFields(){
    document.getElementById("descricao").value = "";
    document.getElementById("preco").value = "";
    document.getElementById("categoria").value = "";
    document.getElementById("qtd_estoque").value = "";
    document.getElementById("fornecedor").value = "";
    document.getElementById("tipo").value = "";
    document.getElementById("qtd_entrada").value = "";
    document.getElementById("marca").value = "";
    document.getElementById("cor").value = "";
    document.getElementById("imagemUrl").value = "";
}


async function addProduct(){
    const formE1 = document.querySelector("#formadd");
    const formData = new FormData(formE1);
    const product = Object.fromEntries(formData);
    const option = {
        method : 'POST',
        headers : {'Content-Type': 'application/json'},
        body : JSON.stringify(product)
    }
    const result = await apiFetch(`/produto/add`, option);
    if(result.status === 201){
        clearTextFields();
        alert('Cadastrado com sucesso');
        document.location.href = "index.html";
    }
    else{
        alert('Erro ao cadastrar')
    }
}

// O campo de foto é montado por JS para ficar igual ao da tela de edição.
document.getElementById("campoImagem").innerHTML = campoImagemHtml();
ligarCampoImagem();
