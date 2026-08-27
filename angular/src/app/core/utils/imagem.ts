/**
 * Preparo da foto do produto no navegador.
 *
 * A imagem é guardada como data URL na própria linha do produto (coluna
 * `imagem_url`), então precisa ser pequena: aqui ela é redimensionada e
 * recomprimida em JPEG antes de virar base64, para não estourar o banco nem o
 * tamanho da requisição.
 */

/** Maior lado (largura ou altura) da imagem enviada, em pixels. */
export const LADO_MAXIMO = 800;

/** Tamanho máximo aceito para a data URL final. */
export const TAMANHO_MAXIMO_BYTES = 600 * 1024;

/** Qualidades JPEG tentadas, da melhor para a mais comprimida. */
const QUALIDADES = [0.85, 0.7, 0.55, 0.4];

/**
 * Converte o arquivo escolhido pelo admin em uma data URL JPEG já
 * redimensionada. Rejeita com uma mensagem pronta para exibir quando o arquivo
 * não é imagem ou continua grande demais depois da compressão.
 */
export async function prepararImagemProduto(arquivo: File): Promise<string> {
  if (!arquivo.type.startsWith('image/')) {
    throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WEBP).');
  }

  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);

  const contexto = canvas.getContext('2d');
  if (!contexto) {
    throw new Error('Não foi possível processar a imagem neste navegador.');
  }

  // Fundo branco: o JPEG não tem transparência, e sem isso um PNG transparente
  // ficaria com fundo preto.
  contexto.fillStyle = '#ffffff';
  contexto.fillRect(0, 0, canvas.width, canvas.height);
  contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const qualidade of QUALIDADES) {
    const dataUrl = canvas.toDataURL('image/jpeg', qualidade);
    if (tamanhoEmBytes(dataUrl) <= TAMANHO_MAXIMO_BYTES) {
      return dataUrl;
    }
  }

  throw new Error('Imagem muito pesada. Use uma foto menor.');
}

/** Tamanho aproximado da data URL em bytes (cada 4 chars base64 = 3 bytes). */
function tamanhoEmBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  return Math.ceil((base64.length * 3) / 4);
}
