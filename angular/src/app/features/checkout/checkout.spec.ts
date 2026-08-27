import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Cart } from '../../core/services/cart';
import { Checkout } from './checkout';

const ITENS = [
  { produtoId: 1, descricao: 'Batom matte', preco: 50, quantidade: 2 },
  { produtoId: 2, descricao: 'Shampoo', preco: 30, quantidade: 1 },
];

describe('Checkout', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('loja_carrinho', JSON.stringify(ITENS));

    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function montar() {
    const fixture = TestBed.createComponent(Checkout);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    // O redirecionamento externo é substituído para não sair do ambiente de teste.
    const instancia = fixture.componentInstance as unknown as { irPara: (url: string) => void };
    const irPara = vi.spyOn(instancia, 'irPara').mockImplementation(() => undefined);

    const pagar = async () => {
      el.querySelector<HTMLButtonElement>('.form-actions .btn-primary')!.click();
      await fixture.whenStable();
    };

    return { fixture, el, irPara, pagar };
  }

  it('resume os itens e o total do carrinho', async () => {
    const { el } = await montar();

    const itens = [...el.querySelectorAll('.checkout-list li')].map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(itens[0]).toContain('2x Batom matte');
    expect(el.querySelector('.product-price')?.textContent).toContain('130,00');
  });

  it('prefere a URL de sandbox, limpa o carrinho e redireciona', async () => {
    const { irPara, pagar } = await montar();

    await pagar();
    const req = http.expectOne('/checkout/criar');
    expect(req.request.body).toEqual({
      itens: [
        { produtoId: 1, quantidade: 2 },
        { produtoId: 2, quantidade: 1 },
      ],
    });

    req.flush({ initPoint: 'https://mp/prod', sandboxInitPoint: 'https://mp/sandbox' });

    expect(irPara).toHaveBeenCalledWith('https://mp/sandbox');
    expect(TestBed.inject(Cart).vazio()).toBe(true);
  });

  it('usa a URL de produção quando não há sandbox', async () => {
    const { irPara, pagar } = await montar();

    await pagar();
    http.expectOne('/checkout/criar').flush({ initPoint: 'https://mp/prod', sandboxInitPoint: null });

    expect(irPara).toHaveBeenCalledWith('https://mp/prod');
  });

  it('preserva o carrinho quando a preferência vem sem URL', async () => {
    const { fixture, el, irPara, pagar } = await montar();

    await pagar();
    http.expectOne('/checkout/criar').flush({ initPoint: null, sandboxInitPoint: null });
    await fixture.whenStable();

    expect(irPara).not.toHaveBeenCalled();
    expect(TestBed.inject(Cart).vazio()).toBe(false);
    expect(el.querySelector('.login-message')?.textContent).toContain('sem URL de pagamento');
  });

  it('manda logar quando a sessão expirou', async () => {
    const { fixture, pagar } = await montar();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    await pagar();
    http.expectOne('/checkout/criar').flush('', { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { redirect: '/checkout' } });
    expect(TestBed.inject(Cart).vazio()).toBe(false);
  });

  it('reabilita o botão após falha do backend', async () => {
    const { fixture, el, pagar } = await montar();

    await pagar();
    http.expectOne('/checkout/criar').error(new ProgressEvent('erro'));
    await fixture.whenStable();

    const botao = el.querySelector<HTMLButtonElement>('.form-actions .btn-primary')!;
    expect(botao.disabled).toBe(false);
    expect(el.querySelector('.login-message')?.textContent).toContain('Backend indisponível');
  });
});
