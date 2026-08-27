export type StatusPedido = 'PAID' | 'PENDING' | 'CANCELLED' | 'FAILED';

export interface ItemPedido {
  descricao: string;
  quantidade: number;
}

/** Retorno de `GET /pedidos/meus`. */
export interface Pedido {
  id: number;
  status: StatusPedido;
  total: number;
  criadoEm: string | null;
  itens: ItemPedido[];
}

/** Retorno de `POST /checkout/criar` (preferência do Mercado Pago). */
export interface PreferenciaPagamento {
  initPoint: string | null;
  sandboxInitPoint: string | null;
}
