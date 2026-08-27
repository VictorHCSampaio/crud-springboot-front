import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProdutoLoja } from '../../core/models/produto';
import { Cart } from '../../core/services/cart';
import { Loja } from './loja';
import { ProductCard } from './product-card';

function produto(over: Partial<ProdutoLoja> = {}): ProdutoLoja {
  return {
    id: 1,
    descricao: 'Batom matte',
    marca: 'Ruby',
    categoria: 'Maquiagem',
    cor: 'Vermelho',
    tipo: 'Batom',
    preco: 50,
    qtdEstoque: 10,
    ...over,
  };
}

const CATALOGO = [
  produto({ id: 1, descricao: 'Batom matte', marca: 'Ruby', categoria: 'Maquiagem' }),
  produto({ id: 2, descricao: 'Shampoo hidratante', marca: 'Lola', categoria: 'Cabelo' }),
  produto({ id: 3, descricao: 'Condicionador', marca: 'Lola', categoria: 'Cabelo', qtdEstoque: 0 }),
];

describe('Loja', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function montar(q = '') {
    const fixture = TestBed.createComponent(Loja);
    fixture.componentRef.setInput('q', q);
    await fixture.whenStable();

    http.expectOne('/loja/produtos').flush(CATALOGO);
    await fixture.whenStable();

    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lista todos os produtos e monta a navegação por categoria em ordem alfabética', async () => {
    const { el } = await montar();

    expect(el.querySelectorAll('app-product-card').length).toBe(3);
    const categorias = [...el.querySelectorAll('.nav-category')].map((b) => b.textContent?.trim());
    expect(categorias).toEqual(['Ver tudo', 'Cabelo', 'Maquiagem']);
  });

  it('filtra pela categoria selecionada', async () => {
    const { fixture, el } = await montar();

    const cabelo = [...el.querySelectorAll<HTMLButtonElement>('.nav-category')].find(
      (b) => b.textContent?.trim() === 'Cabelo',
    );
    cabelo!.click();
    await fixture.whenStable();

    expect(el.querySelectorAll('app-product-card').length).toBe(2);
    expect(el.querySelector('.section-title')?.textContent?.trim()).toBe('Cabelo');
  });

  it('filtra pelo termo de busca em descrição, marca e categoria', async () => {
    const { el } = await montar('lola');

    expect(el.querySelectorAll('app-product-card').length).toBe(2);
    expect(el.querySelector('.section-title')?.textContent?.trim()).toBe('Resultados da busca');
  });

  it('mostra estado vazio citando o termo quando a busca não encontra nada', async () => {
    const { el } = await montar('inexistente');

    expect(el.querySelectorAll('app-product-card').length).toBe(0);
    expect(el.querySelector('.store-empty')?.textContent).toContain('"inexistente"');
  });

  it('adiciona ao carrinho e confirma na tela', async () => {
    const { fixture, el } = await montar();
    const cart = TestBed.inject(Cart);

    el.querySelector<HTMLButtonElement>('app-product-card .btn-outline')!.click();
    await fixture.whenStable();

    expect(cart.quantidade()).toBe(1);
    // O legado usa um único <p class="store-subtitle"> para erro e sucesso.
    const aviso = el.querySelector('.store-subtitle.success-message');
    expect(aviso?.textContent).toContain('adicionado ao carrinho');
  });

  it('desabilita a compra de produto sem estoque', async () => {
    const { el } = await montar('condicionador');

    const botao = el.querySelector<HTMLButtonElement>('app-product-card .btn-outline');
    expect(botao?.disabled).toBe(true);
    expect(el.querySelector('.product-stock')?.textContent?.trim()).toBe('Indisponível');
  });

  it('avisa quando o backend não responde', async () => {
    const fixture = TestBed.createComponent(Loja);
    await fixture.whenStable();

    http.expectOne('/loja/produtos').error(new ProgressEvent('erro'));
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const aviso = el.querySelector('.store-subtitle');
    expect(aviso?.textContent).toContain('Backend indisponível');
    expect(aviso?.classList.contains('success-message')).toBe(false);
  });

  it('mostra a mensagem de catálogo vazio quando a loja não tem produtos', async () => {
    const fixture = TestBed.createComponent(Loja);
    await fixture.whenStable();

    http.expectOne('/loja/produtos').flush([]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.store-empty')?.textContent).toContain('Nenhum produto disponível');
  });
});

describe('ProductCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function montar(over: Partial<ProdutoLoja>) {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('produto', produto(over));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra a foto do produto quando há imagem', async () => {
    const el = await montar({ imagemUrl: 'data:image/jpeg;base64,abc' });

    expect(el.querySelector<HTMLImageElement>('.thumb-img')?.src).toBe(
      'data:image/jpeg;base64,abc',
    );
    expect(el.querySelector('.thumb-initial')).toBeNull();
  });

  it('cai na inicial da marca quando o produto não tem foto', async () => {
    const el = await montar({ imagemUrl: null });

    expect(el.querySelector('.thumb-img')).toBeNull();
    expect(el.querySelector('.thumb-initial')?.textContent?.trim()).toBe('R');
  });
});
