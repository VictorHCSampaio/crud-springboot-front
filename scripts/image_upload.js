/**
 * Preparo da foto do produto no navegador (telas admin do front legado).
 *
 * A imagem vai para o backend como data URL na própria linha do produto
 * (coluna `imagem_url`), então é redimensionada e recomprimida em JPEG antes de
 * virar base64 — sem isso a requisição e o banco ficariam pesados demais.
 */

/** Maior lado (largura ou altura) da imagem enviada, em pixels. */
const IMAGEM_LADO_MAXIMO = 800;

/** Tamanho máximo aceito para a data URL final. */
const IMAGEM_TAMANHO_MAXIMO_BYTES = 600 * 1024;

/** Qualidades JPEG tentadas, da melhor para a mais comprimida. */
const IMAGEM_QUALIDADES = [0.85, 0.7, 0.55, 0.4];

/** Tamanho aproximado da data URL em bytes (cada 4 chars base64 = 3 bytes). */
function dataUrlBytes(dataUrl) {
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    return Math.ceil((base64.length * 3) / 4);
}

/**
 * Converte o arquivo escolhido em data URL JPEG já redimensionada.
 * Lança Error com mensagem pronta para exibir quando não dá para usar o arquivo.
 */
async function prepararImagemProduto(arquivo) {
    if (!arquivo.type.startsWith("image/")) {
        throw new Error("Escolha um arquivo de imagem (JPG, PNG ou WEBP).");
    }

    const bitmap = await createImageBitmap(arquivo);
    const escala = Math.min(1, IMAGEM_LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);

    const contexto = canvas.getContext("2d");
    if (!contexto) {
        throw new Error("Não foi possível processar a imagem neste navegador.");
    }

    // Fundo branco: JPEG não tem transparência, e sem isso um PNG transparente
    // ficaria com fundo preto.
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    for (const qualidade of IMAGEM_QUALIDADES) {
        const dataUrl = canvas.toDataURL("image/jpeg", qualidade);
        if (dataUrlBytes(dataUrl) <= IMAGEM_TAMANHO_MAXIMO_BYTES) {
            return dataUrl;
        }
    }

    throw new Error("Imagem muito pesada. Use uma foto menor.");
}

/**
 * Liga o campo de foto do formulário: input de arquivo + prévia + botão remover.
 * O valor final fica no input escondido `imagemUrl`, que já viaja no FormData.
 *
 * Espera a marcação criada por `campoImagemHtml()`.
 */
function ligarCampoImagem(raiz = document) {
    const arquivo = raiz.querySelector("#imagemArquivo");
    const hidden = raiz.querySelector("#imagemUrl");
    const preview = raiz.querySelector("#imagemPreview");
    const ajuda = raiz.querySelector("#imagemAjuda");
    const remover = raiz.querySelector("#imagemRemover");
    if (!arquivo || !hidden) return;

    const AJUDA_PADRAO = "JPG, PNG ou WEBP. A imagem é reduzida automaticamente antes do envio.";

    function render() {
        const valor = hidden.value;
        preview.innerHTML = valor
            ? `<img src="${valor}" alt="Prévia da foto do produto">`
            : `<i class="fas fa-image"></i>`;
        remover.style.display = valor ? "" : "none";
    }

    function mensagem(texto, erro) {
        ajuda.textContent = texto || AJUDA_PADRAO;
        ajuda.classList.toggle("imagem-erro", Boolean(erro));
    }

    arquivo.addEventListener("change", async () => {
        const file = arquivo.files && arquivo.files[0];
        if (!file) return;
        try {
            hidden.value = await prepararImagemProduto(file);
            mensagem("", false);
        } catch (falha) {
            arquivo.value = "";
            mensagem(falha.message, true);
        }
        render();
    });

    remover.addEventListener("click", () => {
        // Limpa o input para que escolher o mesmo arquivo de novo dispare o change.
        arquivo.value = "";
        hidden.value = "";
        mensagem("", false);
        render();
    });

    mensagem("", false);
    render();
}

/** Marcação do campo de foto, compartilhada pelo cadastro e pela edição. */
function campoImagemHtml(valorAtual = "") {
    return `
        <div class="form-group imagem-campo">
            <label for="imagemArquivo">Foto do produto</label>
            <input type="hidden" name="imagemUrl" id="imagemUrl" value="${valorAtual}">
            <div class="imagem-preview" id="imagemPreview"></div>
            <input type="file" id="imagemArquivo" accept="image/*">
            <button type="button" class="btn btn-secondary" id="imagemRemover">
                <i class="fas fa-trash"></i> Remover foto
            </button>
            <p class="imagem-ajuda" id="imagemAjuda"></p>
        </div>
    `;
}
