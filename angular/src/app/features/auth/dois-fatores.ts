import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { AuthShell } from '../../layout/auth-shell';
import { destinoSeguro } from './redirect';

@Component({
  selector: 'app-dois-fatores',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell],
  templateUrl: './dois-fatores.html',
})
export class DoisFatores implements OnInit {
  readonly redirect = input<string | undefined>(undefined);

  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly codigo = signal('');
  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);
  protected readonly validando = signal(false);
  protected readonly carregandoQr = signal(false);
  protected readonly qrUrl = signal('');
  protected readonly secret = signal('');
  protected readonly setupVisivel = signal(false);
  protected readonly saindo = signal(false);

  /** `redirect` só está disponível após a construção do componente. */
  ngOnInit(): void {
    if (!this.auth.primaryAuth()) {
      void this.router.navigate(['/login']);
      return;
    }

    if (this.auth.fullAuth()) {
      void this.router.navigateByUrl(this.destino());
    }
  }

  /** O campo aceita apenas os 6 dígitos do TOTP. */
  protected digitar(campo: HTMLInputElement): void {
    const limpo = campo.value.replace(/\D/g, '').slice(0, 6);
    this.codigo.set(limpo);
    campo.value = limpo;
  }

  protected async validar(): Promise<void> {
    this.definirMensagem('', false);

    const codigo = this.codigo().trim();
    if (!/^\d{6}$/.test(codigo)) {
      this.definirMensagem('O código 2FA deve ter exatamente 6 dígitos.', false);
      return;
    }

    this.validando.set(true);
    try {
      await this.auth.verificar2FA(codigo);
      await this.auth.carregarPerfil();
      await this.router.navigateByUrl(this.destino());
    } catch (erro) {
      this.definirMensagem(this.textoDoErro(erro as HttpErrorResponse), false);
    } finally {
      this.validando.set(false);
    }
  }

  protected async configurar(): Promise<void> {
    this.definirMensagem('', false);
    this.carregandoQr.set(true);

    try {
      const setup = await this.auth.setup2FA();
      this.qrUrl.set(
        setup.qrUri
          ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(setup.qrUri)}`
          : '',
      );
      this.secret.set(setup.secret || 'Secret não retornado.');
      this.setupVisivel.set(true);
      this.definirMensagem('Configuração carregada com sucesso.', true);
    } catch (erro) {
      this.definirMensagem(
        (erro as HttpErrorResponse).status === 0
          ? 'Backend indisponível em localhost:8443'
          : 'Não foi possível obter configuração 2FA agora.',
        false,
      );
    } finally {
      this.carregandoQr.set(false);
    }
  }

  protected async voltarAoLogin(): Promise<void> {
    this.saindo.set(true);
    await this.auth.sair();
    this.saindo.set(false);
    await this.router.navigate(['/login']);
  }

  private destino(): string {
    return destinoSeguro(this.redirect(), '/loja');
  }

  private definirMensagem(texto: string, sucesso: boolean): void {
    this.mensagem.set(texto);
    this.sucesso.set(sucesso);
  }

  private textoDoErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Backend indisponível em localhost:8443';
    }
    if (erro.status === 401) {
      return 'Código 2FA inválido';
    }
    if (erro.status === 423) {
      return 'Conta temporariamente bloqueada';
    }
    return 'Não foi possível validar o 2FA no momento.';
  }
}
