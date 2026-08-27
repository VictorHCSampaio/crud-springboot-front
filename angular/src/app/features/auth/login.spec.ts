import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { Login } from './login';

describe('Login', () => {
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  async function montar(inputs: Record<string, string> = {}) {
    const fixture = TestBed.createComponent(Login);
    for (const [nome, valor] of Object.entries(inputs)) {
      fixture.componentRef.setInput(nome, valor);
    }
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;

    const preencher = async (usuario: string, senha: string) => {
      el.querySelector<HTMLInputElement>('#usuario')!.value = usuario;
      el.querySelector<HTMLInputElement>('#usuario')!.dispatchEvent(new Event('input'));
      el.querySelector<HTMLInputElement>('#senha')!.value = senha;
      el.querySelector<HTMLInputElement>('#senha')!.dispatchEvent(new Event('input'));
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };

    /** Drena a cadeia de promises de `entrar()` antes de checar o resultado. */
    const assentar = async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      await fixture.whenStable();
    };

    return { fixture, el, preencher, assentar };
  }

  it('envia as credenciais e segue para o 2FA preservando o destino', async () => {
    const { preencher, assentar } = await montar({ redirect: '/checkout' });

    await preencher('victor', 'segredo');
    const req = http.expectOne('/auth/login');
    expect(req.request.body).toEqual({ username: 'victor', password: 'segredo' });
    req.flush('ok');
    await assentar();

    expect(TestBed.inject(Auth).primaryAuth()).toBe(true);
    expect(navigate).toHaveBeenCalledWith(['/2fa'], { queryParams: { redirect: '/checkout' } });
  });

  it('recusa destino externo vindo da query string', async () => {
    const { preencher, assentar } = await montar({ redirect: 'https://evil.example/rouba' });

    await preencher('victor', 'segredo');
    http.expectOne('/auth/login').flush('ok');
    await assentar();

    expect(navigate).toHaveBeenCalledWith(['/2fa'], { queryParams: {} });
  });

  it('mostra erro de credenciais inválidas', async () => {
    const { el, preencher, assentar } = await montar();

    await preencher('victor', 'errada');
    http.expectOne('/auth/login').flush('', { status: 401, statusText: 'Unauthorized' });
    await assentar();

    expect(el.querySelector('.login-message')?.textContent).toContain('Usuário ou senha inválidos');
    expect(TestBed.inject(Auth).primaryAuth()).toBe(false);
  });

  it('mostra erro de backend fora do ar', async () => {
    const { el, preencher, assentar } = await montar();

    await preencher('victor', 'segredo');
    http.expectOne('/auth/login').error(new ProgressEvent('erro'));
    await assentar();

    expect(el.querySelector('.login-message')?.textContent).toContain('Backend indisponível');
  });

  it('confirma o cadastro recém-criado', async () => {
    const { el } = await montar({ registered: 'true' });

    const msg = el.querySelector('.login-message');
    expect(msg?.textContent).toContain('Conta criada com sucesso');
    expect(msg?.classList.contains('success-message')).toBe(true);
  });

  it('confirma a senha resetada', async () => {
    const { el } = await montar({ reset: 'true' });

    expect(el.querySelector('.login-message')?.textContent).toContain('Senha resetada com sucesso');
  });

  it('pula o formulário quando só falta o 2FA', async () => {
    localStorage.setItem('auth', 'true');
    await montar({ redirect: '/carrinho' });

    expect(navigate).toHaveBeenCalledWith(['/2fa'], { queryParams: { redirect: '/carrinho' } });
  });
});
