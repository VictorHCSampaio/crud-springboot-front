import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProdutoLoja } from '../../core/models/produto';
import { Cart } from '../../core/services/cart';
import { ProdutoDetalhe } from './produto-detalhe';

const PRODUTO: ProdutoLoja = {
  id: 7,
  descricao: 'Batom matte',
  marca: 'Ruby',
  categoria: 'Maquiagem',
  cor: 'Vermelho',
  tipo: null,
  preco: 50,
  qtdEstoque: 4,
};

describe('ProdutoDetalhe', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function montar(produto: ProdutoLoja = PRODUTO) {
    const fixture = TestBed.createComponent(ProdutoDetalhe);
    fixture.componentRef.setInput('id', String(produto.id));
    await fixture.whenStable();

    http.expectOne(`/loja/produtos/${produto.id}`).flush(produto);
    await fixture.whenStable();

    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('exibe os dados do produto e omite especificações vazias', async () => {
    const { el } = await montar();

    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Batom matte');
    expect(el.querySelector('.product-detail-brand')?.textContent?.trim()).toBe('Ruby');

    const rotulos = [...el.querySelectorAll('.spec-label')].map((s) => s.textContent?.trim());
    expect(rotulos).toEqual(['Categoria', 'Marca', 'Cor', 'Estoque']);
    expect(rotulos).not.toContain('Tipo');
  });

  it('limita a quantidade ao estoque disponível', async () => {
    const { fixture, el } = await montar();
    const input = el.querySelector<HTMLInputElement>('#qty')!;

    input.value = '99';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(input.value).toBe('4');
  });

  it('não aceita quantidade menor que 1', async () => {
    const { fixture, el } = await montar();
    const input = el.querySelector<HTMLInputElement>('#qty')!;

    input.value = '0';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(input.value).toBe('1');
  });

  it('adiciona ao carrinho a quantidade escolhida', async () => {
    const { fixture, el } = await montar();
    const cart = TestBed.inject(Cart);
    const input = el.querySelector<HTMLInputElement>('#qty')!;

    input.value = '3';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    el.querySelector<HTMLButtonElement>('.product-buy-row .btn-primary')!.click();
    await fixture.whenStable();

    expect(cart.quantidade()).toBe(3);
    expect(cart.total()).toBe(150);
  });

  it('bloqueia a compra de produto sem estoque', async () => {
    const { el } = await montar({ ...PRODUTO, qtdEstoque: 0 });

    expect(el.querySelector<HTMLButtonElement>('.product-buy-row .btn-primary')?.disabled).toBe(
      true,
    );
    expect(el.querySelector('.product-stock')?.textContent?.trim()).toBe('Indisponível');
  });

  it('informa quando o produto não existe', async () => {
    const fixture = TestBed.createComponent(ProdutoDetalhe);
    fixture.componentRef.setInput('id', '999');
    await fixture.whenStable();

    http.expectOne('/loja/produtos/999').flush('', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.login-message')?.textContent).toContain('não encontrado');
    expect(el.querySelector('.product-detail')).toBeNull();
  });
});
