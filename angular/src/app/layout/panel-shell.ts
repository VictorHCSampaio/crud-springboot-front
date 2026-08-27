import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Modelo de painel: cartão com cabeçalho de página (título + ações) e corpo.
 *
 * Serve tanto às telas administrativas quanto a blocos dentro da loja
 * (carrinho, checkout), por isso não impõe a centralização — quem centraliza
 * é o `CenteredShell` ou o `StoreShell` que o envolve.
 *
 * ```html
 * <app-panel-shell titulo="Carrinho" icone="fa-shopping-cart">
 *   <a acoes routerLink="/loja" class="btn btn-secondary">Continuar comprando</a>
 *   ...conteúdo...
 * </app-panel-shell>
 * ```
 */
@Component({
  selector: 'app-panel-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container">
      @if (logo()) {
        <div class="page-logo"><i class="fas {{ logo() }}"></i></div>
      }
      <header class="header">
        <h1>
          @if (icone()) {
            <i class="fas {{ icone() }}"></i>
          }
          {{ titulo() }}
        </h1>
        <div class="header-actions">
          <ng-content select="[acoes]" />
        </div>
      </header>

      <ng-content />
    </section>
  `,
})
export class PanelShell {
  readonly titulo = input.required<string>();
  /** Ícone dentro do `<h1>`. */
  readonly icone = input('');
  /** Ícone grande acima do cabeçalho (`.page-logo`), como no legado. */
  readonly logo = input('');
}
