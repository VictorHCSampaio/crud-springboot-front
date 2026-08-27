import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from '../../app';
import { routerProviders } from '../../app.config';

/**
 * As três telas de retorno compartilham um componente e se diferenciam apenas
 * pelo `data` da rota — por isso o teste navega de verdade, em vez de setar
 * os inputs na mão.
 */
describe('RetornoPagamento', () => {
  async function navegarPara(url: string) {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [routerProviders, provideHttpClient(), provideHttpClientTesting()],
    });

    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();

    return fixture.nativeElement as HTMLElement;
  }

  it('mostra o desfecho aprovado', async () => {
    const el = await navegarPara('/pagamento/sucesso');

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Pagamento aprovado');
    expect(el.querySelector('.page-logo i')?.className).toContain('fa-check-circle');
    expect(el.querySelector('.btn-primary')?.textContent?.trim()).toBe('Ver meus pedidos');
    expect(el.querySelector('.btn-primary')?.getAttribute('href')).toBe('/meus-pedidos');
  });

  it('mostra o desfecho pendente', async () => {
    const el = await navegarPara('/pagamento/pendente');

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Pagamento pendente');
    expect(el.querySelector('.page-logo i')?.className).toContain('fa-clock');
    expect(el.querySelector('.login-subtitle')?.textContent).toContain('aguardando a confirmação');
  });

  it('mostra o desfecho recusado e volta para o carrinho', async () => {
    const el = await navegarPara('/pagamento/falha');

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Pagamento não concluído');
    expect(el.querySelector('.page-logo i')?.className).toContain('fa-times-circle');
    expect(el.querySelector('.btn-primary')?.getAttribute('href')).toBe('/carrinho');
  });
});
