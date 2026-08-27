import { Injectable, computed, signal } from '@angular/core';
import { ItemCarrinho } from '../models/carrinho';
import { ProdutoLoja } from '../models/produto';

const CART_KEY = 'loja_carrinho';

/**
 * Carrinho do cliente, persistido em localStorage e exposto como signals para
 * que header, listagem e checkout reajam à mesma fonte de verdade.
 */
@Injectable({ providedIn: 'root' })
export class Cart {
  private readonly _itens = signal<ItemCarrinho[]>(this.ler());

  readonly itens = this._itens.asReadonly();
  readonly vazio = computed(() => this._itens().length === 0);
  readonly quantidade = computed(() =>
    this._itens().reduce((soma, item) => soma + item.quantidade, 0),
  );
  readonly total = computed(() =>
    this._itens().reduce((soma, item) => soma + item.preco * item.quantidade, 0),
  );

  adicionar(produto: ProdutoLoja, quantidade = 1): void {
    const itens = [...this._itens()];
    const existente = itens.find((item) => item.produtoId === produto.id);

    if (existente) {
      existente.quantidade += quantidade;
    } else {
      itens.push({
        produtoId: produto.id,
        descricao: produto.descricao,
        preco: produto.preco,
        quantidade,
      });
    }

    this.persistir(itens);
  }

  /** Quantidade zero ou negativa remove o item. */
  atualizarQuantidade(produtoId: number, quantidade: number): void {
    this.persistir(
      this._itens()
        .map((item) => (item.produtoId === produtoId ? { ...item, quantidade } : item))
        .filter((item) => item.quantidade > 0),
    );
  }

  remover(produtoId: number): void {
    this.persistir(this._itens().filter((item) => item.produtoId !== produtoId));
  }

  limpar(): void {
    localStorage.removeItem(CART_KEY);
    this._itens.set([]);
  }

  private persistir(itens: ItemCarrinho[]): void {
    localStorage.setItem(CART_KEY, JSON.stringify(itens));
    this._itens.set(itens);
  }

  private ler(): ItemCarrinho[] {
    try {
      const bruto = localStorage.getItem(CART_KEY);
      return bruto ? (JSON.parse(bruto) as ItemCarrinho[]) : [];
    } catch {
      return [];
    }
  }
}
