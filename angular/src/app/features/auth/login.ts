import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { AuthShell } from '../../layout/auth-shell';
import { destinoSeguro } from './redirect';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login implements OnInit {
  readonly redirect = input<string | undefined>(undefined);
  readonly registered = input<string | undefined>(undefined);
  readonly reset = input<string | undefined>(undefined);

  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);

  /**
   * Os inputs vinculados à query string só existem depois da construção do
   * componente, por isso a decisão inicial fica aqui e não no construtor.
   */
  ngOnInit(): void {
    // Quem já está autenticado não vê o formulário: vai direto ao destino ou
    // à etapa que falta, como no legado.
    if (this.auth.fullAuth()) {
      void this.router.navigateByUrl(destinoSeguro(this.redirect(), '/loja'));
      return;
    }

    if (this.auth.primaryAuth()) {
      void this.irParaDoisFatores();
      return;
    }

    if (this.registered() === 'true') {
      this.avisar('Conta criada com sucesso. Faça login para continuar.');
    } else if (this.reset() === 'true') {
      this.avisar('Senha resetada com sucesso. Faça login com sua nova senha.');
    }
  }

  protected async entrar(): Promise<void> {
    this.mensagem.set('');
    this.sucesso.set(false);

    try {
      await this.auth.login(this.form.getRawValue());
      await this.irParaDoisFatores();
    } catch (erro) {
      this.mensagem.set(this.textoDoErro(erro as HttpErrorResponse));
    }
  }

  private irParaDoisFatores(): Promise<boolean> {
    const redirect = destinoSeguro(this.redirect(), '');
    return this.router.navigate(['/2fa'], {
      queryParams: redirect ? { redirect } : {},
    });
  }

  private avisar(texto: string): void {
    this.mensagem.set(texto);
    this.sucesso.set(true);
  }

  private textoDoErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Backend indisponível. Inicie a API e tente novamente.';
    }
    if (erro.status === 401 || erro.status === 403) {
      return 'Usuário ou senha inválidos.';
    }
    return 'Não foi possível autenticar no momento. Tente novamente.';
  }
}
