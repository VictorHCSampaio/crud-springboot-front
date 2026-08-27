import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { AuthShell } from '../../layout/auth-shell';

@Component({
  selector: 'app-cadastro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.html',
})
export class Cadastro {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    aceitePrivacidade: [false],
  });

  protected readonly mensagem = signal('');

  protected async cadastrar(): Promise<void> {
    this.mensagem.set('');

    const dados = this.form.getRawValue();
    if (!dados.aceitePrivacidade) {
      this.mensagem.set('É necessário aceitar a Política de Privacidade.');
      return;
    }

    try {
      await this.auth.cadastrar(dados);
      await this.router.navigate(['/login'], { queryParams: { registered: 'true' } });
    } catch (erro) {
      this.mensagem.set(this.textoDoErro(erro as HttpErrorResponse));
    }
  }

  private textoDoErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Backend indisponível. Inicie a API e tente novamente.';
    }
    if (erro.status === 400 || erro.status === 409) {
      return 'Dados inválidos, consentimento ausente ou usuário já cadastrado.';
    }
    return 'Não foi possível concluir o cadastro agora.';
  }
}
