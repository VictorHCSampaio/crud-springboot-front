import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { Cadastro } from './cadastro';
import { DoisFatores } from './dois-fatores';
import { ResetarSenha } from './resetar-senha';

/** Drena a cadeia de promises dos handlers antes de checar o resultado. */
async function assentar(fixture: ComponentFixture<unknown>) {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
}

function preencher(el: HTMLElement, seletor: string, valor: string) {
  const campo = el.querySelector<HTMLInputElement>(seletor)!;
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
}

describe('Cadastro', () => {
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  async function montar() {
    const fixture = TestBed.createComponent(Cadastro);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;


    const enviar = async (aceite: boolean) => {
      preencher(el, '#nome', 'Victor');
      preencher(el, '#usuario', 'victor');
      preencher(el, '#email', 'victor@example.com');
      preencher(el, '#senha', 'senhaforte1');
      if (aceite) {
        const check = el.querySelector<HTMLInputElement>('#aceitePrivacidade')!;
        check.checked = true;
        check.dispatchEvent(new Event('change'));
      }
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await assentar(fixture);
    };

    return { fixture, el, enviar };
  }

  it('exige o aceite da política antes de chamar a API', async () => {
    const { el, enviar } = await montar();

    await enviar(false);

    expect(el.querySelector('.login-message')?.textContent).toContain(
      'necessário aceitar a Política de Privacidade',
    );
    http.expectNone('/auth/register');
  });

  it('cadastra e leva ao login sinalizando a conta criada', async () => {
    const { fixture, enviar } = await montar();

    await enviar(true);
    const req = http.expectOne('/auth/register');
    expect(req.request.body).toEqual({
      nome: 'Victor',
      username: 'victor',
      email: 'victor@example.com',
      password: 'senhaforte1',
      aceitePrivacidade: true,
    });
    req.flush('ok');
    await assentar(fixture);

    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { registered: 'true' } });
  });

  it('informa usuário já cadastrado', async () => {
    const { fixture, el, enviar } = await montar();

    await enviar(true);
    http.expectOne('/auth/register').flush('', { status: 409, statusText: 'Conflict' });
    await assentar(fixture);

    expect(el.querySelector('.login-message')?.textContent).toContain('já cadastrado');
  });
});

describe('DoisFatores', () => {
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;
  let navigateByUrl: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('auth', 'true');

    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  async function montar(redirect?: string) {
    const fixture = TestBed.createComponent(DoisFatores);
    if (redirect) {
      fixture.componentRef.setInput('redirect', redirect);
    }
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const digitar = async (codigo: string) => {
      preencher(el, '#twoFaCode', codigo);
      await fixture.whenStable();
    };

    const validar = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await assentar(fixture);
    };

    return { fixture, el, digitar, validar };
  }

  it('manda para o login quando nem a senha foi validada', async () => {
    localStorage.clear();
    await montar();

    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('descarta caracteres não numéricos e limita a 6 dígitos', async () => {
    const { el, digitar } = await montar();

    await digitar('12a3b456789');

    expect(el.querySelector<HTMLInputElement>('#twoFaCode')!.value).toBe('123456');
  });

  it('recusa código incompleto sem chamar a API', async () => {
    const { el, digitar, validar } = await montar();

    await digitar('123');
    await validar();

    expect(el.querySelector('.login-message')?.textContent).toContain('exatamente 6 dígitos');
    http.expectNone('/auth/2fa/verify');
  });

  it('valida o código, carrega o perfil e vai ao destino', async () => {
    const { fixture, digitar, validar } = await montar('/checkout');

    await digitar('123456');
    await validar();

    const verify = http.expectOne('/auth/2fa/verify');
    expect(verify.request.body).toEqual({ code: 123456 });
    verify.flush('ok');
    await assentar(fixture);

    http.expectOne('/auth/me').flush({ id: 1, username: 'victor', nome: 'Victor', email: 'v@e.com', role: 'USER' });
    await assentar(fixture);

    expect(TestBed.inject(Auth).fullAuth()).toBe(true);
    expect(navigateByUrl).toHaveBeenCalledWith('/checkout');
  });

  it('informa código inválido', async () => {
    const { fixture, el, digitar, validar } = await montar();

    await digitar('000000');
    await validar();
    http.expectOne('/auth/2fa/verify').flush('', { status: 401, statusText: 'Unauthorized' });
    await assentar(fixture);

    expect(el.querySelector('.login-message')?.textContent).toContain('Código 2FA inválido');
  });

  it('informa conta bloqueada', async () => {
    const { fixture, el, digitar, validar } = await montar();

    await digitar('000000');
    await validar();
    http.expectOne('/auth/2fa/verify').flush('', { status: 423, statusText: 'Locked' });
    await assentar(fixture);

    expect(el.querySelector('.login-message')?.textContent).toContain('temporariamente bloqueada');
  });

  it('exibe o QR e o secret ao configurar o autenticador', async () => {
    const { fixture, el } = await montar();

    expect(el.querySelector('.twofa-setup-result')?.classList.contains('hidden')).toBe(true);

    el.querySelector<HTMLButtonElement>('.twofa-setup .btn-secondary')!.click();
    await assentar(fixture);

    http.expectOne('/auth/2fa/setup').flush({ qrUri: 'otpauth://totp/x', secret: 'ABC123' });
    await assentar(fixture);

    const bloco = el.querySelector('.twofa-setup-result')!;
    expect(bloco.classList.contains('hidden')).toBe(false);
    expect(bloco.querySelector('img')?.getAttribute('src')).toContain(
      encodeURIComponent('otpauth://totp/x'),
    );
    expect(bloco.querySelector('.twofa-secret span')?.textContent).toBe('ABC123');
  });
});

describe('ResetarSenha', () => {
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  async function montar() {
    const fixture = TestBed.createComponent(ResetarSenha);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }



  it('troca para a etapa de confirmação depois de enviar o código', async () => {
    const { fixture, el } = await montar();

    expect(el.querySelectorAll('.reset-form')[1].classList.contains('hidden')).toBe(true);

    preencher(el, '#email', 'victor@example.com');
    el.querySelectorAll('form')[0].dispatchEvent(new Event('submit'));
    await assentar(fixture);

    const req = http.expectOne('/auth/password-reset/request');
    expect(req.request.body).toEqual({ email: 'victor@example.com' });
    req.flush('ok');
    await assentar(fixture);

    const blocos = el.querySelectorAll('.reset-form');
    expect(blocos[0].classList.contains('hidden')).toBe(true);
    expect(blocos[1].classList.contains('hidden')).toBe(false);
    expect(el.querySelector('.success-message')?.textContent).toContain('Código enviado');
  });

  it('informa e-mail não encontrado e mantém a primeira etapa', async () => {
    const { fixture, el } = await montar();

    preencher(el, '#email', 'ninguem@example.com');
    el.querySelectorAll('form')[0].dispatchEvent(new Event('submit'));
    await assentar(fixture);

    http.expectOne('/auth/password-reset/request').flush('', { status: 400, statusText: 'Bad Request' });
    await assentar(fixture);

    expect(el.querySelector('.login-message')?.textContent).toContain('E-mail inválido');
    expect(el.querySelectorAll('.reset-form')[1].classList.contains('hidden')).toBe(true);
  });

  it('recusa senhas divergentes sem chamar a API', async () => {
    const { fixture, el } = await montar();

    preencher(el, '#token', '123456');
    preencher(el, '#newPassword', 'senha1');
    preencher(el, '#confirmPassword', 'senha2');
    el.querySelectorAll('form')[1].dispatchEvent(new Event('submit'));
    await assentar(fixture);

    expect(el.querySelectorAll('.login-message')[1].textContent).toContain('não coincidem');
    http.expectNone('/auth/password-reset/confirm');
  });

  it('reseta a senha e volta ao login após o aviso', async () => {
    const { fixture, el } = await montar();

    preencher(el, '#token', '123456');
    preencher(el, '#newPassword', 'senhaforte1');
    preencher(el, '#confirmPassword', 'senhaforte1');
    el.querySelectorAll('form')[1].dispatchEvent(new Event('submit'));
    await assentar(fixture);

    const req = http.expectOne('/auth/password-reset/confirm');
    expect(req.request.body).toEqual({ token: '123456', newPassword: 'senhaforte1' });
    req.flush('ok');
    await assentar(fixture);

    expect(el.querySelectorAll('.login-message')[1].textContent).toContain('Senha resetada');
    expect(navigate).not.toHaveBeenCalled();

    // O legado aguarda 2s exibindo o aviso antes de redirecionar.
    await new Promise((resolve) => setTimeout(resolve, 2100));
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { reset: 'true' } });
  });

  it('informa código inválido ou expirado', async () => {
    const { fixture, el } = await montar();

    preencher(el, '#token', 'errado');
    preencher(el, '#newPassword', 'senhaforte1');
    preencher(el, '#confirmPassword', 'senhaforte1');
    el.querySelectorAll('form')[1].dispatchEvent(new Event('submit'));
    await assentar(fixture);

    http.expectOne('/auth/password-reset/confirm').flush('', { status: 400, statusText: 'Bad Request' });
    await assentar(fixture);

    expect(el.querySelectorAll('.login-message')[1].textContent).toContain('inválido ou expirado');
  });
});
