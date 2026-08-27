import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { routerProviders } from './app.config';

describe('rotas', () => {
  beforeEach(() => localStorage.clear());

  async function montar() {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [routerProviders, provideHttpClient(), provideHttpClientTesting()],
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    return { fixture, router, el: fixture.nativeElement as HTMLElement };
  }

  it('carrega a política de privacidade dentro do shell centralizado', async () => {
    const { fixture, router, el } = await montar();

    await router.navigate(['/privacidade']);
    await fixture.whenStable();

    expect(el.querySelector('.page-centered .container')).not.toBeNull();
    expect(el.querySelector('.header h1')?.textContent).toContain('Política de Privacidade');
  });

  it('resolve /loja antes do curinga do shell centralizado', async () => {
    const { fixture, router, el } = await montar();

    await router.navigate(['/loja']);
    await fixture.whenStable();

    // Sem `?q=`, o router vincula o input como undefined: a vitrine precisa
    // renderizar mesmo assim.

    // A vitrine monta o próprio StoreShell; se o curinga tivesse capturado a
    // rota, teríamos o container centralizado da tela de erro no lugar.
    expect(el.querySelector('.store-page app-site-header')).not.toBeNull();
    expect(el.querySelector('.section-title')).not.toBeNull();
    expect(el.querySelector('.page-centered')).toBeNull();
  });

  it('bloqueia o checkout sem sessão e preserva o destino', async () => {
    const { fixture, router } = await montar();

    await router.navigateByUrl('/checkout');
    await fixture.whenStable();

    expect(router.url).toContain('/login');
    expect(decodeURIComponent(router.url)).toContain('redirect=/checkout');
  });

  it('manda para o 2FA quando só a senha foi validada', async () => {
    localStorage.setItem('auth', 'true');
    const { fixture, router } = await montar();

    await router.navigateByUrl('/meus-pedidos');
    await fixture.whenStable();

    expect(router.url).toContain('/2fa');
    expect(decodeURIComponent(router.url)).toContain('redirect=/meus-pedidos');
  });

  it('libera o checkout com sessão completa', async () => {
    localStorage.setItem('auth', 'true');
    localStorage.setItem('auth_2fa', 'true');
    const { fixture, router, el } = await montar();

    await router.navigateByUrl('/checkout');
    await fixture.whenStable();

    expect(router.url).toBe('/checkout');
    expect(el.querySelector('.header h1')?.textContent).toContain('Checkout');
  });

  it('barra o admin quando o backend não confirma a role', async () => {
    // Só o localStorage diz ADMIN: o guard reconfirma em /auth/me.
    localStorage.setItem('auth', 'true');
    localStorage.setItem('auth_2fa', 'true');
    localStorage.setItem('auth_role', 'ADMIN');

    const { fixture, router } = await montar();
    const http = TestBed.inject(HttpTestingController);

    const navegacao = router.navigateByUrl('/admin');
    await new Promise((resolve) => setTimeout(resolve, 0));
    http.expectOne('/auth/me').flush({
      id: 2,
      username: 'ana',
      nome: 'Ana',
      email: 'a@e.com',
      role: 'USER',
    });
    await navegacao;
    await fixture.whenStable();

    expect(router.url).toBe('/loja');
  });

  it('libera o admin quando o backend confirma a role', async () => {
    localStorage.setItem('auth', 'true');
    localStorage.setItem('auth_2fa', 'true');

    const { fixture, router, el } = await montar();
    const http = TestBed.inject(HttpTestingController);

    const navegacao = router.navigateByUrl('/admin/usuarios');
    await new Promise((resolve) => setTimeout(resolve, 0));
    http.expectOne('/auth/me').flush({
      id: 1,
      username: 'victor',
      nome: 'Victor',
      email: 'v@e.com',
      role: 'ADMIN',
    });
    await navegacao;
    await fixture.whenStable();

    http.expectOne('/admin/users').flush([]);
    await fixture.whenStable();

    expect(router.url).toBe('/admin/usuarios');
    expect(el.querySelector('.header h1')?.textContent).toContain('Usuários (Admin)');
  });

  it('cai na tela de não encontrada em rota desconhecida, sem loop de redirect', async () => {
    const { fixture, router, el } = await montar();

    await router.navigate(['/rota-inexistente']);
    await fixture.whenStable();

    expect(el.querySelector('.header h1')?.textContent).toContain('não encontrada');
  });
});
