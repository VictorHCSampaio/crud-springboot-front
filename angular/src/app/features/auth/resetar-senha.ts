import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { AuthShell } from '../../layout/auth-shell';

@Component({
  selector: 'app-resetar-senha',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink],
  templateUrl: './resetar-senha.html',
})
export class ResetarSenha {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly formSolicitacao = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly formConfirmacao = this.fb.nonNullable.group({
    token: ['', Validators.required],
    newPassword: ['', Validators.required],
    confirmPassword: ['', Validators.required],
  });

  /** A etapa de confirmação só aparece depois do código enviado. */
  protected readonly etapaConfirmacao = signal(false);

  protected readonly mensagemSolicitacao = signal('');
  protected readonly sucessoSolicitacao = signal(false);
  protected readonly mensagemConfirmacao = signal('');
  protected readonly sucessoConfirmacao = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  private timer?: ReturnType<typeof setTimeout>;

  protected async solicitar(): Promise<void> {
    this.mensagemSolicitacao.set('');
    this.sucessoSolicitacao.set(false);

    try {
      await this.auth.solicitarResetSenha(this.formSolicitacao.getRawValue().email);
      this.mensagemSolicitacao.set(
        'Código enviado para seu e-mail. Verifique sua caixa de entrada.',
      );
      this.sucessoSolicitacao.set(true);
      this.etapaConfirmacao.set(true);
    } catch (erro) {
      this.mensagemSolicitacao.set(this.textoSolicitacao(erro as HttpErrorResponse));
    }
  }

  protected async confirmar(): Promise<void> {
    this.mensagemConfirmacao.set('');
    this.sucessoConfirmacao.set(false);

    const { token, newPassword, confirmPassword } = this.formConfirmacao.getRawValue();
    if (newPassword !== confirmPassword) {
      this.mensagemConfirmacao.set('As senhas não coincidem.');
      return;
    }

    try {
      await this.auth.confirmarResetSenha(token, newPassword);
      this.mensagemConfirmacao.set('Senha resetada com sucesso. Redirecionando para login...');
      this.sucessoConfirmacao.set(true);
      this.timer = setTimeout(() => {
        void this.router.navigate(['/login'], { queryParams: { reset: 'true' } });
      }, 2000);
    } catch (erro) {
      this.mensagemConfirmacao.set(this.textoConfirmacao(erro as HttpErrorResponse));
    }
  }

  private textoSolicitacao(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Backend indisponível em localhost:8443. Inicie a API e tente novamente.';
    }
    if (erro.status === 400) {
      return 'E-mail inválido ou não encontrado.';
    }
    if (erro.status === 404) {
      return 'Endpoint de reset não encontrado em localhost:8443.';
    }
    return 'Erro ao enviar solicitação. Tente novamente.';
  }

  private textoConfirmacao(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Backend indisponível em localhost:8443. Inicie a API e tente novamente.';
    }
    if (erro.status === 400) {
      return 'Código inválido ou expirado.';
    }
    if (erro.status === 404) {
      return 'Endpoint de confirmação não encontrado em localhost:8443.';
    }
    return 'Erro ao resetar senha. Tente novamente.';
  }
}
