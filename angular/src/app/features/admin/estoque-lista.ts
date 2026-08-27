import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProdutoAdmin } from '../../core/models/produto';
import { Auth } from '../../core/services/auth';
import { Estoque } from '../../core/services/estoque';
import { PanelShell } from '../../layout/panel-shell';
import { TableResponsive } from '../../shared/ui/table-responsive';

const SEM_CONEXAO =
  'Não foi possível conectar à API. Verifique se o backend está no ar em ' +
  'https://localhost:8443 e se o certificado autoassinado foi aceito no navegador.';

/** Listagem administrativa de produtos, com busca por ID e exclusão. */
@Component({
  selector: 'app-estoque-lista',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelShell, TableResponsive, RouterLink],
  templateUrl: './estoque-lista.html',
})
export class EstoqueLista {
  private readonly estoque = inject(Estoque);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  private readonly produtos = signal<ProdutoAdmin[]>([]);

  /**
   * A lista admin vem de `findAll()`, que traz ativos e inativos. Como o
   * `delete` do backend é soft-delete (`ativo=false`), os inativos são
   * escondidos aqui: o produto some da tela após remover, sem perder o
   * histórico no banco.
   */
  protected readonly visiveis = computed(() =>
    this.produtos().filter((produto) => produto.ativo !== false),
  );

  /** Mensagem no lugar da tabela: carregando, lista vazia ou erro. */
  protected readonly aviso = signal('Carregando produtos...');
  protected readonly avisoErro = signal(false);

  constructor() {
    this.listarTodos();
  }

  protected listarTodos(): void {
    this.mostrarAviso('Carregando produtos...', false);

    this.estoque.listarTodos().subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.avisarListaVazia(produtos);
      },
      error: (erro: HttpErrorResponse) => {
        this.produtos.set([]);
        this.mostrarAviso(this.textoDoErroAoListar(erro), true);
      },
    });
  }

  protected consultarId(campo: HTMLInputElement): void {
    const id = campo.value;
    if (!id) {
      return;
    }

    this.estoque.porId(id).subscribe({
      next: (produto) => {
        this.produtos.set([produto]);
        this.avisarListaVazia([produto]);
      },
    });
  }

  protected confirmarDelete(id: number): void {
    if (!window.confirm('Tem certeza que deseja remover este produto da loja?')) {
      return;
    }

    this.estoque.remover(id).subscribe({
      next: () => {
        window.alert('Produto removido da loja (id: ' + id + ').');
        this.listarTodos();
      },
      error: (erro: HttpErrorResponse) => {
        window.alert(
          erro.status === 0
            ? 'Falha de conexão ao remover o produto.'
            : `Não foi possível remover o produto (HTTP ${erro.status}).`,
        );
      },
    });
  }

  protected async sair(): Promise<void> {
    await this.auth.sair();
    await this.router.navigate(['/loja']);
  }

  /**
   * Distingue "nada cadastrado" de "só há produtos já removidos"; com produtos
   * visíveis a mensagem sai de cena e a tabela aparece.
   */
  private avisarListaVazia(produtos: ProdutoAdmin[]): void {
    if (this.visiveis().length) {
      this.mostrarAviso('', false);
      return;
    }

    this.mostrarAviso(
      produtos.length
        ? 'Nenhum produto ativo. Os produtos removidos ficam ocultos aqui.'
        : 'Nenhum produto cadastrado ainda. Clique em "Novo Produto".',
      false,
    );
  }

  private mostrarAviso(texto: string, erro: boolean): void {
    this.aviso.set(texto);
    this.avisoErro.set(erro);
  }

  private textoDoErroAoListar(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return SEM_CONEXAO;
    }
    if (erro.status === 401 || erro.status === 403) {
      return 'Sem permissão para listar produtos. Faça login como ADMIN.';
    }
    return `Erro ao carregar produtos (HTTP ${erro.status}).`;
  }
}
