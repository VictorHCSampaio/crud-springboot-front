import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TipoBadge = 'success' | 'warning' | 'danger' | 'info';

/** Selo colorido para status de pedido e role de usuário. */
@Component({
  selector: 'app-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge badge-{{ tipo() }}"><ng-content /></span>`,
})
export class Badge {
  readonly tipo = input<TipoBadge>('info');
}
