import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Credenciais, DadosCadastro, Perfil, Role, Setup2FA } from '../models/usuario';

const AUTH_KEY = 'auth';
const AUTH_2FA_KEY = 'auth_2fa';
const AUTH_ROLE_KEY = 'auth_role';

/**
 * Estado de sessão e chamadas de autenticação.
 *
 * O backend autentica em duas etapas: `/auth/login` valida a senha e
 * `/auth/2fa/verify` conclui a sessão. As flags ficam em localStorage (mesmas
 * chaves do frontend legado) e são espelhadas em signals para os guards e o
 * cabeçalho reagirem sem recarregar a página.
 */
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);

  /** Senha validada, 2FA ainda pendente. */
  readonly primaryAuth = signal(localStorage.getItem(AUTH_KEY) === 'true');
  /** Senha e 2FA validados: sessão completa. */
  readonly fullAuth = signal(localStorage.getItem(AUTH_2FA_KEY) === 'true');
  readonly role = signal<Role | null>(localStorage.getItem(AUTH_ROLE_KEY) as Role | null);
  readonly isAdmin = computed(() => this.role() === 'ADMIN');

  async login(credenciais: Credenciais): Promise<void> {
    await firstValueFrom(
      this.http.post('/auth/login', credenciais, { responseType: 'text' }),
    );
    this.marcarPrimaryAuth();
  }

  async cadastrar(dados: DadosCadastro): Promise<void> {
    await firstValueFrom(this.http.post('/auth/register', dados, { responseType: 'text' }));
  }

  setup2FA(): Promise<Setup2FA> {
    return firstValueFrom(this.http.post<Setup2FA>('/auth/2fa/setup', {}));
  }

  async verificar2FA(code: string): Promise<void> {
    await firstValueFrom(
      this.http.post('/auth/2fa/verify', { code: Number(code) }, { responseType: 'text' }),
    );
    this.marcarFullAuth();
  }

  /** Encerra a sessão no backend; erros de rede não impedem a limpeza local. */
  async sair(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/auth/signout', {}, { responseType: 'text' }));
    } catch (error) {
      console.error('Falha ao encerrar sessão no backend.', error);
    } finally {
      this.limparEstado();
    }
  }

  /** Perfil atual, ou `null` quando a sessão não é mais válida. */
  async carregarPerfil(): Promise<Perfil | null> {
    try {
      const perfil = await firstValueFrom(this.http.get<Perfil>('/auth/me'));
      if (perfil?.role) {
        this.role.set(perfil.role);
        localStorage.setItem(AUTH_ROLE_KEY, perfil.role);
      }
      return perfil;
    } catch {
      return null;
    }
  }

  solicitarResetSenha(email: string): Promise<string> {
    return firstValueFrom(
      this.http.post('/auth/password-reset/request', { email }, { responseType: 'text' }),
    );
  }

  confirmarResetSenha(token: string, newPassword: string): Promise<string> {
    return firstValueFrom(
      this.http.post(
        '/auth/password-reset/confirm',
        { token, newPassword },
        { responseType: 'text' },
      ),
    );
  }

  async excluirMinhaConta(): Promise<void> {
    await firstValueFrom(this.http.delete('/auth/me', { responseType: 'text' }));
    this.limparEstado();
  }

  private marcarPrimaryAuth(): void {
    localStorage.setItem(AUTH_KEY, 'true');
    localStorage.removeItem(AUTH_2FA_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    this.primaryAuth.set(true);
    this.fullAuth.set(false);
    this.role.set(null);
  }

  private marcarFullAuth(): void {
    localStorage.setItem(AUTH_2FA_KEY, 'true');
    this.fullAuth.set(true);
  }

  private limparEstado(): void {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(AUTH_2FA_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    this.primaryAuth.set(false);
    this.fullAuth.set(false);
    this.role.set(null);
  }
}
