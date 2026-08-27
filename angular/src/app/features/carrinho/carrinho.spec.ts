import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Cart } from '../../core/services/cart';
import { Carrinho } from './carrinho';

const ITENS = [
  { produtoId: 1, descricao: 'Batom matte', preco: 50, quantidade: 2 },
  { produtoId: 2, descricao: 'Shampoo', preco: 30, quantidade: 1 },
];

describe('Carrinho', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('loja_carrinho', JSON.stringify(ITENS));

    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  async function montar() {
    const fixture = TestBed.createComponent(Carrinho);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lista os itens com subtotal e total', async () => {
    const { el } = await montar();

    const linhas = el.querySelectorAll('tbody tr');
    expect(linhas.length).toBe(2);
    expect(linhas[0].children[3].textContent).toContain('100,00');
    expect(el.querySelector('.product-price')?.textContent).toContain('130,00');
  });

  it('recalcula o total ao alterar a quantidade', async () => {
    const { fixture, el } = await montar();

    const campo = el.querySelector<HTMLInputElement>('tbody tr input')!;
    campo.value = '3';
    campo.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(el.querySelector('.product-price')?.textContent).toContain('180,00');
  });

  it('corrige quantidade inválida no próprio campo', async () => {
    const { fixture, el } = await montar();

    const campo = el.querySelector<HTMLInputElement>('tbody tr input')!;
    campo.value = '0';
    campo.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(campo.value).toBe('1');
    expect(TestBed.inject(Cart).quantidade()).toBe(2);
  });

  it('remove um item e mostra o estado vazio quando esvazia', async () => {
    const { fixture, el } = await montar();

    for (const botao of [...el.querySelectorAll<HTMLButtonElement>('.btn-danger')]) {
      botao.click();
      await fixture.whenStable();
    }

    expect(el.querySelector('.store-empty')?.textContent).toContain('carrinho está vazio');
    expect(el.querySelector('table')).toBeNull();
  });

  it('manda logar antes do checkout quando não há sessão completa', async () => {
    const { fixture, el } = await montar();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    el.querySelector<HTMLButtonElement>('.form-actions .btn-primary')!.click();
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { redirect: '/checkout' } });
  });

  it('vai direto ao checkout com sessão completa', async () => {
    localStorage.setItem('auth', 'true');
    localStorage.setItem('auth_2fa', 'true');

    const { fixture, el } = await montar();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    el.querySelector<HTMLButtonElement>('.form-actions .btn-primary')!.click();
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith(['/checkout']);
  });
});
