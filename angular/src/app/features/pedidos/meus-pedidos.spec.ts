import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Pedido } from '../../core/models/pedido';
import { MeusPedidos } from './meus-pedidos';

const PEDIDOS: Pedido[] = [
  {
    id: 10,
    status: 'PAID',
    total: 130,
    criadoEm: '2026-03-01T14:30:00Z',
    itens: [
      { descricao: 'Batom matte', quantidade: 2 },
      { descricao: 'Shampoo', quantidade: 1 },
    ],
  },
  { id: 11, status: 'PENDING', total: 50, criadoEm: null, itens: [] },
  { id: 12, status: 'FAILED', total: 20, criadoEm: null, itens: [] },
];

describe('MeusPedidos', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function montar(resposta: Pedido[] = PEDIDOS) {
    const fixture = TestBed.createComponent(MeusPedidos);
    await fixture.whenStable();

    http.expectOne('/pedidos/meus').flush(resposta);
    await fixture.whenStable();

    return { el: fixture.nativeElement as HTMLElement };
  }

  it('lista os pedidos com status colorido e itens resumidos', async () => {
    const { el } = await montar();

    const linhas = el.querySelectorAll('tbody tr');
    expect(linhas.length).toBe(3);
    expect(linhas[0].children[0].textContent?.trim()).toBe('#10');
    expect(linhas[0].querySelector('.badge')?.className).toContain('badge-success');
    expect(linhas[0].children[4].textContent?.trim()).toBe('2x Batom matte, 1x Shampoo');

    expect(linhas[1].querySelector('.badge')?.className).toContain('badge-warning');
    expect(linhas[2].querySelector('.badge')?.className).toContain('badge-danger');
  });

  it('mostra traço quando não há data de criação', async () => {
    const { el } = await montar();

    expect(el.querySelectorAll('tbody tr')[1].children[3].textContent?.trim()).toBe('-');
  });

  it('mostra estado vazio para quem nunca comprou', async () => {
    const { el } = await montar([]);

    expect(el.querySelector('.store-empty')?.textContent).toContain('ainda não tem pedidos');
    expect(el.querySelector('table')).toBeNull();
  });

  it('avisa quando a listagem falha', async () => {
    const fixture = TestBed.createComponent(MeusPedidos);
    await fixture.whenStable();

    http.expectOne('/pedidos/meus').error(new ProgressEvent('erro'));
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.login-message')?.textContent).toContain('Não foi possível carregar');
  });
});
