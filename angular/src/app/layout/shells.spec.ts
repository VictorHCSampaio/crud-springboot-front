import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthShell } from './auth-shell';
import { PanelShell } from './panel-shell';

@Component({
  imports: [PanelShell],
  template: `
    <app-panel-shell titulo="Carrinho" icone="fa-shopping-cart">
      <button acoes type="button" class="btn btn-secondary">Continuar</button>
      <p class="corpo">conteúdo</p>
    </app-panel-shell>
  `,
})
class PanelHost {}

@Component({
  imports: [AuthShell],
  template: `
    <app-auth-shell titulo="Entrar" subtitulo="Acesse sua conta" icone="fa-lock-open">
      <form class="login-form"></form>
      <p authLinks class="auth-link-wrapper">Criar conta</p>
    </app-auth-shell>
  `,
})
class AuthHost {}

describe('PanelShell', () => {
  it('projeta ações no cabeçalho e o restante no corpo', async () => {
    const fixture = TestBed.createComponent(PanelHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.header h1')?.textContent?.trim()).toContain('Carrinho');
    expect(el.querySelector('.header h1 i')?.className).toContain('fa-shopping-cart');
    expect(el.querySelector('.header-actions button')?.textContent).toContain('Continuar');
    // O corpo fica fora do cabeçalho.
    expect(el.querySelector('.header .corpo')).toBeNull();
    expect(el.querySelector('.container > .corpo')).not.toBeNull();
  });
});

describe('AuthShell', () => {
  it('renderiza título, subtítulo e projeta formulário e links', async () => {
    const fixture = TestBed.createComponent(AuthHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.login-card h1')?.textContent?.trim()).toBe('Entrar');
    expect(el.querySelector('.login-subtitle')?.textContent?.trim()).toBe('Acesse sua conta');
    expect(el.querySelector('.page-logo i')?.className).toContain('fa-lock-open');
    expect(el.querySelector('.login-card .login-form')).not.toBeNull();
    expect(el.querySelector('.login-card .auth-link-wrapper')?.textContent).toContain('Criar conta');
  });

  it('omite o subtítulo quando não informado', async () => {
    @Component({ imports: [AuthShell], template: `<app-auth-shell titulo="2FA" />` })
    class SemSubtitulo {}

    const fixture = TestBed.createComponent(SemSubtitulo);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.login-subtitle')).toBeNull();
  });
});
