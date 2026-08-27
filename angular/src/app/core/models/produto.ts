/**
 * Produto do catálogo público (`GET /loja/produtos`), que usa camelCase.
 */
export interface ProdutoLoja {
  id: number;
  descricao: string | null;
  marca: string | null;
  categoria: string | null;
  cor: string | null;
  tipo: string | null;
  preco: number;
  qtdEstoque: number | null;
  /** Foto do produto como data URL base64; ausente enquanto não houver foto. */
  imagemUrl?: string | null;
}

/**
 * Produto do CRUD administrativo (`/produto/*`), que usa snake_case e expõe
 * campos internos de estoque não visíveis na loja.
 */
export interface ProdutoAdmin {
  id: number;
  descricao: string;
  preco: number;
  categoria: string | null;
  qtd_estoque: number | null;
  fornecedor: string | null;
  tipo: string | null;
  qtd_entrada: number | null;
  marca: string | null;
  cor: string | null;
  imagemUrl?: string | null;
  /**
   * O `delete` do backend é soft-delete: o produto continua na listagem, com
   * `ativo=false`. Ausente nas respostas antigas, por isso opcional.
   */
  ativo?: boolean;
}

/**
 * Payload dos formulários administrativos.
 *
 * Os campos numéricos vão como número (ou `null` quando em branco), e não como
 * texto: os `input[type=number]` do Angular já convertem. O legado enviava
 * `FormData`, onde um campo vazio virava `""` — valor que o backend não
 * consegue desserializar em campo numérico.
 */
export interface ProdutoFormulario {
  descricao: string;
  preco: number | null;
  categoria: string;
  qtd_estoque: number | null;
  fornecedor: string;
  tipo: string;
  qtd_entrada: number | null;
  marca: string;
  cor: string;
  /** Data URL da foto, ou `''` quando o admin não escolheu imagem. */
  imagemUrl: string;
}

/** Mesmo payload da edição, que também envia o id. */
export interface ProdutoFormularioEdicao extends ProdutoFormulario {
  id: string;
}
