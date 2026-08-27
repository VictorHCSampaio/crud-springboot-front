/**
 * Item do carrinho, persistido em localStorage (o backend só recebe
 * `produtoId` e `quantidade` no checkout).
 */
export interface ItemCarrinho {
  produtoId: number;
  descricao: string | null;
  preco: number;
  quantidade: number;
}
