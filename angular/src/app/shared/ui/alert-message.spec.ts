import { TestBed } from '@angular/core/testing';
import { AlertMessage } from './alert-message';

describe('AlertMessage', () => {
  it('não renderiza nada sem texto', async () => {
    const fixture = TestBed.createComponent(AlertMessage);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('p')).toBeNull();
  });

  it('marca a mensagem de sucesso com a classe correspondente', async () => {
    const fixture = TestBed.createComponent(AlertMessage);
    fixture.componentRef.setInput('texto', 'Conta criada');
    fixture.componentRef.setInput('tipo', 'sucesso');
    await fixture.whenStable();

    const p = (fixture.nativeElement as HTMLElement).querySelector('p');
    expect(p?.textContent?.trim()).toBe('Conta criada');
    expect(p?.classList.contains('success-message')).toBe(true);
  });

  it('não aplica a classe de sucesso em erros', async () => {
    const fixture = TestBed.createComponent(AlertMessage);
    fixture.componentRef.setInput('texto', 'Usuário ou senha inválidos.');
    await fixture.whenStable();

    const p = (fixture.nativeElement as HTMLElement).querySelector('p');
    expect(p?.classList.contains('success-message')).toBe(false);
  });
});
