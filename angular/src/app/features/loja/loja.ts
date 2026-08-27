import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { ProdutoLoja } from '../../core/models/produto';
import { Cart } from '../../core/services/cart';
import { Catalogo } from '../../core/services/catalogo';
import { StoreShell } from '../../layout/store-shell';
import { EmptyState } from '../../shared/ui/empty-state';
import { ProductCard } from './product-card';

/**
 * Vitrine pública: lista o catálogo, filtra por categoria e pelo termo de
 * busca vindo da query string (`/loja?q=...`).
 */
@Component({
  selector: 'app-loja',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StoreShell, ProductCard, EmptyState],
  templateUrl: './loja.html',
})
export class Loja {
  /**
   * Termo de busca, vinculado à query string pelo router.
   *
   * O transform é necessário porque `withComponentInputBinding` vincula um
   * query param ausente como `undefined`, sobrescrevendo o valor inicial.
   */
  readonly q = input('', { transform: (valor: string | undefined) => valor ?? '' });

  private readonly catalogo = inject(Catalogo);
  private readonly cart = inject(Cart);

  protected readonly produtos = signal<ProdutoLoja[]>([]);
  protected readonly carregado = signal(false);
  /** Elemento único de mensagem, como no legado: serve a erro e a sucesso. */
  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);
  protected readonly categoriaAtiva = signal('');

  protected readonly busca = computed(() => this.q().trim().toLowerCase());

  protected readonly categorias = computed(() =>
    [
      ...new Set(
        this.produtos()
          .map((p) => p.categoria)
          .filter((c): c is string => !!c),
      ),
    ].sort((a, b) => a.localeCompare(b, 'pt-BR')),
  );

  protected readonly produtosFiltrados = computed(() => {
    const categoria = this.categoriaAtiva();
    const termo = this.busca();

    return this.produtos().filter((p) => {
      const combinaCategoria = !categoria || p.categoria === categoria;
      const texto = `${p.descricao ?? ''} ${p.marca ?? ''} ${p.categoria ?? ''}`.toLowerCase();
      return combinaCategoria && (!termo || texto.includes(termo));
    });
  });

  protected readonly titulo = computed(
    () => this.categoriaAtiva() || (this.busca() ? 'Resultados da busca' : 'Nossos produtos'),
  );

  /** O legado distingue catálogo vazio de filtro sem resultado. */
  protected readonly textoVazio = computed(() => {
    if (this.carregado() && this.produtos().length === 0) {
      return 'Nenhum produto disponível no momento.';
    }
    return this.busca()
      ? `Nenhum produto encontrado para "${this.q().trim()}".`
      : 'Nenhum produto encontrado.';
  });

  constructor() {
    this.carregar();
  }

  protected adicionar(produto: ProdutoLoja): void {
    this.cart.adicionar(produto, 1);
    this.mensagem.set(`${produto.descricao || 'Produto'} adicionado ao carrinho.`);
    this.sucesso.set(true);
  }

  private carregar(): void {
    this.catalogo.listar().subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.carregado.set(true);
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          erro.status === 0
            ? 'Backend indisponível. Tente novamente.'
            : 'Não foi possível carregar os produtos.',
        );
        this.sucesso.set(false);
        this.carregado.set(true);
      },
    });
  }
}
