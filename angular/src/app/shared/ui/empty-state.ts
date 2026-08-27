import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Estado vazio / carregando de listagens. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p class="store-empty">{{ mensagem() }}</p>`,
})
export class EmptyState {
  readonly mensagem = input.required<string>();
}
