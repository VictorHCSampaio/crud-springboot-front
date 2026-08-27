import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SiteHeader } from './site-header/site-header';

/**
 * Modelo de tela pública da loja: cabeçalho fixo, faixa opcional de navegação
 * e área de conteúdo centralizada.
 *
 * A faixa de navegação é projetada via `[storeNav]` porque precisa ficar fora
 * de `.store-main` para ocupar a largura total, colada ao cabeçalho.
 *
 * ```html
 * <app-store-shell [termo]="busca()">
 *   <nav storeNav class="site-nav">...</nav>
 *   <h1 class="section-title">Nossos produtos</h1>
 * </app-store-shell>
 * ```
 */
@Component({
  selector: 'app-store-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SiteHeader],
  template: `
    <div class="store-page">
      <app-site-header [busca]="busca()" [termo]="termo()" />
      <ng-content select="[storeNav]" />
      <main class="store-main">
        <ng-content />
      </main>
    </div>
  `,
})
export class StoreShell {
  readonly busca = input(true);
  readonly termo = input('');
}
