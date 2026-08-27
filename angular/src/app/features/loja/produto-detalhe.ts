import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProdutoLoja } from '../../core/models/produto';
import { Cart } from '../../core/services/cart';
import { Catalogo } from '../../core/services/catalogo';
import { formatBRL, textoParcelamento } from '../../core/utils/format';
import { StoreShell } from '../../layout/store-shell';

interface Especificacao {
  rotulo: string;
  valor: string;
}

/** Detalhe do produto, com escolha de quantidade limitada ao estoque. */
@Component({
  selector: 'app-produto-detalhe',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StoreShell, RouterLink],
  templateUrl: './produto-detalhe.html',
})
export class ProdutoDetalhe {
  /** Vinculado ao parâmetro `:id` da rota. */
  readonly id = input.required<string>();

  private readonly catalogo = inject(Catalogo);
  private readonly cart = inject(Cart);

  protected readonly produto = signal<ProdutoLoja | null>(null);
  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);
  protected readonly quantidade = signal(1);

  protected readonly estoque = computed(() => this.produto()?.qtdEstoque ?? 0);
  protected readonly emEstoque = computed(() => this.estoque() > 0);
  protected readonly preco = computed(() => formatBRL(this.produto()?.preco));
  protected readonly parcelamento = computed(() => textoParcelamento(this.produto()?.preco));

  protected readonly inicial = computed(() => {
    const p = this.produto();
    return p ? (p.marca || p.descricao || '?').trim().charAt(0).toUpperCase() : '';
  });

  protected readonly especificacoes = computed<Especificacao[]>(() => {
    const p = this.produto();
    if (!p) {
      return [];
    }

    return (
      [
        { rotulo: 'Categoria', valor: p.categoria },
        { rotulo: 'Marca', valor: p.marca },
        { rotulo: 'Cor', valor: p.cor },
        { rotulo: 'Tipo', valor: p.tipo },
        { rotulo: 'Estoque', valor: String(this.estoque()) },
      ] satisfies { rotulo: string; valor: string | null }[]
    ).filter((spec): spec is Especificacao => !!spec.valor);
  });

  constructor() {
    effect(() => this.carregar(this.id()));
  }

  protected adicionar(): void {
    const produto = this.produto();
    if (!produto) {
      return;
    }

    this.cart.adicionar(produto, this.quantidade());
    this.mensagem.set('Adicionado ao carrinho.');
    this.sucesso.set(true);
  }

  /**
   * Mantém a quantidade entre 1 e o estoque disponível.
   *
   * O campo é reescrito explicitamente porque, quando o valor digitado é
   * corrigido para o mesmo número já armazenado, o binding não muda e o input
   * continuaria exibindo o valor inválido.
   */
  protected definirQuantidade(campo: HTMLInputElement): void {
    const numero = Number(campo.value) || 1;
    const limitado = Math.min(Math.max(numero, 1), Math.max(this.estoque(), 1));
    this.quantidade.set(limitado);
    campo.value = String(limitado);
  }

  private carregar(id: string): void {
    this.mensagem.set('');
    this.sucesso.set(false);
    this.catalogo.porId(id).subscribe({
      next: (produto) => this.produto.set(produto),
      error: () => this.mensagem.set('Produto não encontrado.'),
    });
  }
}
