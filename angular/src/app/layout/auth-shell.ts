import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Modelo de tela de autenticação: cartão centralizado com ícone, título e
 * subtítulo. Usado por login, cadastro, 2FA e reset de senha.
 *
 * ```html
 * <app-auth-shell icone="fa-lock-open" titulo="Entrar" subtitulo="Acesse sua conta">
 *   <form class="login-form">...</form>
 *   <p authLinks class="auth-link-wrapper">...</p>
 * </app-auth-shell>
 * ```
 */
@Component({
  selector: 'app-auth-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="page-logo"><i class="fas {{ icone() }}"></i></div>
        <h1>
          @if (iconeTitulo()) {
            <i class="fas {{ iconeTitulo() }}"></i>
          }
          {{ titulo() }}
        </h1>
        @if (subtitulo()) {
          <p class="login-subtitle">{{ subtitulo() }}</p>
        }

        <ng-content />
        <ng-content select="[authLinks]" />
      </div>
    </div>
  `,
})
export class AuthShell {
  readonly titulo = input.required<string>();
  readonly icone = input('fa-box-open');
  readonly subtitulo = input('');
  /** Ícone repetido dentro do `<h1>`, como na tela de 2FA do legado. */
  readonly iconeTitulo = input('');
}
