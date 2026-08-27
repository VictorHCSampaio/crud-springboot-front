import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TipoMensagem = 'erro' | 'sucesso';

/**
 * Mensagem de feedback de formulário/página.
 * Substitui os `<p id="...Message">` manipulados via textContent no legado.
 */
@Component({
  selector: 'app-alert-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (texto()) {
      <p class="login-message" [class.success-message]="tipo() === 'sucesso'" aria-live="polite">
        {{ texto() }}
      </p>
    }
  `,
})
export class AlertMessage {
  readonly texto = input<string>('');
  readonly tipo = input<TipoMensagem>('erro');
}
