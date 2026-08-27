import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthShell } from '../../layout/auth-shell';

/**
 * Tela de retorno do Mercado Pago, reutilizada pelos três desfechos
 * (aprovado, pendente e recusado). O que muda entre eles vem do `data` da
 * rota, vinculado aos inputs pelo router.
 */
@Component({
  selector: 'app-retorno-pagamento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, RouterLink],
  template: `
    <app-auth-shell [icone]="icone()" [titulo]="titulo()" [subtitulo]="subtitulo()">
      <a [routerLink]="acaoRota()" class="btn btn-primary" style="width: 100%">
        {{ acaoRotulo() }}
      </a>
      <p authLinks class="auth-link-wrapper">
        <a routerLink="/loja" class="auth-link">Voltar à loja</a>
      </p>
    </app-auth-shell>
  `,
})
export class RetornoPagamento {
  readonly icone = input.required<string>();
  readonly titulo = input.required<string>();
  readonly subtitulo = input.required<string>();
  readonly acaoRotulo = input.required<string>();
  readonly acaoRota = input.required<string>();
}
