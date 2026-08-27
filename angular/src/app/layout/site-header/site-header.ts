import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { Cart } from '../../core/services/cart';

/**
 * Cabeçalho compartilhado da loja: marca, busca, carrinho e ações de sessão.
 *
 * Substitui scripts/site_header.js. O badge do carrinho e os links de sessão
 * derivam de signals, então acompanham as mudanças sem chamada manual.
 */
@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './site-header.html',
})
export class SiteHeader {
  /** A busca é escondida em telas onde ela não faz sentido (carrinho, checkout). */
  readonly busca = input(true);
  /** Termo atual, para manter o campo preenchido ao voltar de uma busca. */
  readonly termo = input('');

  private readonly router = inject(Router);
  protected readonly auth = inject(Auth);
  protected readonly cart = inject(Cart);

  protected readonly termoBusca = signal('');

  constructor() {
    effect(() => this.termoBusca.set(this.termo()));

    // A role só é buscada quando ainda não é conhecida, evitando um /auth/me
    // a cada navegação.
    effect(() => {
      if (this.auth.fullAuth() && this.auth.role() === null) {
        void this.auth.carregarPerfil();
      }
    });
  }

  protected buscar(event: Event): void {
    event.preventDefault();
    const termo = this.termoBusca().trim();
    void this.router.navigate(['/loja'], { queryParams: termo ? { q: termo } : {} });
  }

  protected async sair(): Promise<void> {
    await this.auth.sair();
    void this.router.navigate(['/loja']);
  }
}
