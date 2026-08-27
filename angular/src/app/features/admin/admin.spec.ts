import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ProdutoAdmin } from '../../core/models/produto';
import { UsuarioAdmin } from '../../core/models/usuario';
import { EstoqueLista } from './estoque-lista';
import { ProdutoEditar } from './produto-editar';
import { ProdutoNovo } from './produto-novo';
import { Usuarios } from './usuarios';

async function assentar(fixture: ComponentFixture<unknown>) {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
}

const PRODUTO: ProdutoAdmin = {
  id: 7,
  descricao: 'Notebook Dell',
  preco: 3500,
  categoria: 'Eletrônicos',
  qtd_estoque: 50,
  fornecedor: 'Dell Brasil',
  tipo: 'Computador',
  qtd_entrada: 50,
  marca: 'Dell',
  cor: 'Prata',
};

function configurar() {
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  return TestBed.inject(HttpTestingController);
}

describe('EstoqueLista', () => {
  let http: HttpTestingController;

  beforeEach(() => (http = configurar()));
  afterEach(() => http.verify());

  async function montar(produtos = [PRODUTO]) {
    const fixture = TestBed.createComponent(EstoqueLista);
    await fixture.whenStable();
    http.expectOne('/produto/listall').flush(produtos);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lista os produtos com as colunas do CRUD em snake_case', async () => {
    const { el } = await montar();

    // `td.cor` são as células de dados; foto/editar/remover usam `center-img`.
    const celulas = [...el.querySelectorAll('tbody td.cor')].map((td) => td.textContent?.trim());
    expect(celulas.slice(0, 10)).toEqual([
      '7',
      'Notebook Dell',
      '3500',
      'Eletrônicos',
      '50',
      'Dell Brasil',
      'Computador',
      '50',
      'Dell',
      'Prata',
    ]);
  });

  it('mostra a miniatura da foto quando o produto tem imagem', async () => {
    const { el } = await montar([{ ...PRODUTO, imagemUrl: 'data:image/jpeg;base64,abc' }]);

    expect(el.querySelector<HTMLImageElement>('.table-thumb')?.src).toBe(
      'data:image/jpeg;base64,abc',
    );
  });

  it('aponta o editar para a rota do produto', async () => {
    const { el } = await montar();

    expect(el.querySelector('.center-img a')?.getAttribute('href')).toBe(
      '/admin/produtos/7/editar',
    );
  });

  it('busca por ID e mostra só o resultado', async () => {
    const { fixture, el } = await montar([PRODUTO, { ...PRODUTO, id: 8, descricao: 'Mouse' }]);
    expect(el.querySelectorAll('tbody tr').length).toBe(2);

    const campo = el.querySelector<HTMLInputElement>('.search-area input')!;
    campo.value = '8';
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await assentar(fixture);

    http.expectOne('/produto/list/8').flush({ ...PRODUTO, id: 8, descricao: 'Mouse' });
    await assentar(fixture);

    expect(el.querySelectorAll('tbody tr').length).toBe(1);
    expect(el.querySelector('tbody td')?.textContent?.trim()).toBe('8');
  });

  it('não exclui quando o usuário cancela a confirmação', async () => {
    const { fixture, el } = await montar();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => undefined);

    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    await assentar(fixture);

    http.expectNone('/produto/delete/7');
    expect(alerta).not.toHaveBeenCalled();
  });

  it('exclui e recarrega a listagem após confirmação', async () => {
    const { fixture, el } = await montar();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => undefined);

    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    await assentar(fixture);

    http.expectOne('/produto/delete/7').flush('ok');
    await assentar(fixture);

    expect(alerta).toHaveBeenCalledWith('Produto removido da loja (id: 7).');
    http.expectOne('/produto/listall').flush([]);
  });

  it('avisa quando a remoção falha e mantém a listagem', async () => {
    const { fixture, el } = await montar();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => undefined);

    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    await assentar(fixture);

    http.expectOne('/produto/delete/7').flush('', { status: 409, statusText: 'Conflict' });
    await assentar(fixture);

    expect(alerta).toHaveBeenCalledWith('Não foi possível remover o produto (HTTP 409).');
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
  });

  // O `delete` do backend é soft-delete: sem esse filtro o produto removido
  // continuaria aparecendo no estoque.
  it('esconde os produtos inativos e explica a lista vazia', async () => {
    const { el } = await montar([{ ...PRODUTO, ativo: false }]);

    expect(el.querySelector('table')).toBeNull();
    expect(el.querySelector('h3')?.textContent).toContain('Nenhum produto ativo');
  });

  it('orienta o cadastro quando não há nenhum produto', async () => {
    const { el } = await montar([]);

    expect(el.querySelector('h3')?.textContent).toContain('Nenhum produto cadastrado ainda');
  });

  it('mostra erro de permissão quando o backend recusa a listagem', async () => {
    const fixture = TestBed.createComponent(EstoqueLista);
    await fixture.whenStable();
    http.expectOne('/produto/listall').flush('', { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();

    const aviso = (fixture.nativeElement as HTMLElement).querySelector('h3');
    expect(aviso?.textContent).toContain('Sem permissão para listar produtos');
    expect(aviso?.getAttribute('style')).toContain('var(--danger)');
  });
});

describe('ProdutoNovo', () => {
  let http: HttpTestingController;

  beforeEach(() => (http = configurar()));
  afterEach(() => http.verify());

  async function montar() {
    const fixture = TestBed.createComponent(ProdutoNovo);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const salvar = async () => {
      for (const [id, valor] of Object.entries({
        descricao: 'Notebook Dell',
        preco: '3500.00',
        categoria: 'Eletrônicos',
        qtd_estoque: '50',
        fornecedor: 'Dell Brasil',
        tipo: 'Computador',
        qtd_entrada: '50',
        marca: 'Dell',
        cor: 'Prata',
      })) {
        const campo = el.querySelector<HTMLInputElement>(`#${id}`)!;
        campo.value = valor;
        campo.dispatchEvent(new Event('input'));
      }
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await assentar(fixture);
    };

    return { fixture, el, salvar };
  }

  it('envia os campos numéricos como número, e não como texto', async () => {
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { fixture, salvar } = await montar();

    await salvar();
    const req = http.expectOne('/produto/add');
    expect(req.request.body).toEqual({
      descricao: 'Notebook Dell',
      preco: 3500,
      categoria: 'Eletrônicos',
      qtd_estoque: 50,
      fornecedor: 'Dell Brasil',
      tipo: 'Computador',
      qtd_entrada: 50,
      marca: 'Dell',
      cor: 'Prata',
      imagemUrl: '',
    });

    req.flush(PRODUTO, { status: 201, statusText: 'Created' });
    await assentar(fixture);

    expect(navigate).toHaveBeenCalledWith(['/admin']);
  });

  it('avisa e permanece na tela quando o cadastro falha', async () => {
    const alerta = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { fixture, salvar } = await montar();

    await salvar();
    http.expectOne('/produto/add').flush('', { status: 500, statusText: 'Server Error' });
    await assentar(fixture);

    expect(alerta).toHaveBeenCalledWith('Erro ao cadastrar');
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('ProdutoEditar', () => {
  let http: HttpTestingController;

  beforeEach(() => (http = configurar()));
  afterEach(() => http.verify());

  it('mostra o aviso de carregamento antes de preencher o formulário', async () => {
    const fixture = TestBed.createComponent(ProdutoEditar);
    fixture.componentRef.setInput('id', '7');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h3')?.textContent).toContain('Carregando dados do produto');
    expect(el.querySelector('form')).toBeNull();

    http.expectOne('/produto/list/7').flush(PRODUTO);
    await fixture.whenStable();

    expect(el.querySelector('h3')).toBeNull();
    expect(el.querySelector<HTMLInputElement>('#descricao')!.value).toBe('Notebook Dell');
    expect(el.querySelector<HTMLInputElement>('#qtd_estoque')!.value).toBe('50');
  });

  it('envia o id junto na atualização e volta ao estoque', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ProdutoEditar);
    fixture.componentRef.setInput('id', '7');
    await fixture.whenStable();
    http.expectOne('/produto/list/7').flush(PRODUTO);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const campo = el.querySelector<HTMLInputElement>('#descricao')!;
    campo.value = 'Notebook Dell XPS';
    campo.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await assentar(fixture);

    const req = http.expectOne('/produto/update');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.id).toBe('7');
    expect(req.request.body.descricao).toBe('Notebook Dell XPS');

    req.flush(PRODUTO);
    await assentar(fixture);

    expect(navigate).toHaveBeenCalledWith(['/admin']);
  });
});

describe('Usuarios', () => {
  let http: HttpTestingController;

  const LISTA: UsuarioAdmin[] = [
    { id: 1, username: 'victor', nome: 'Victor', email: 'v@e.com', role: 'ADMIN', enabled: true },
    { id: 2, username: 'ana', nome: 'Ana', email: 'a@e.com', role: 'USER', enabled: false },
  ];

  beforeEach(() => (http = configurar()));
  afterEach(() => http.verify());

  async function montar() {
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();
    http.expectOne('/admin/users').flush(LISTA);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('lista usuários com o selo da role e o rótulo de ação invertido', async () => {
    const { el } = await montar();

    const linhas = el.querySelectorAll('tbody tr');
    expect(linhas[0].querySelector('.badge')?.className).toContain('badge-info');
    expect(linhas[0].querySelector('button')?.textContent?.trim()).toBe('Tornar USER');
    expect(linhas[0].children[5].textContent?.trim()).toBe('Sim');

    expect(linhas[1].querySelector('.badge')?.className).toContain('badge-success');
    expect(linhas[1].querySelector('button')?.textContent?.trim()).toBe('Tornar ADMIN');
    expect(linhas[1].children[5].textContent?.trim()).toBe('Não');
  });

  it('promove um usuário e recarrega a lista', async () => {
    const { fixture, el } = await montar();

    el.querySelectorAll<HTMLButtonElement>('tbody button')[1].click();
    await assentar(fixture);

    const req = http.expectOne('/admin/users/2/role');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ role: 'ADMIN' });
    req.flush('ok');
    await assentar(fixture);

    expect(el.querySelector('.success-message')?.textContent).toContain('Role atualizada');
    http.expectOne('/admin/users').flush(LISTA);
  });

  it('mostra a mensagem devolvida pelo backend em caso de falha', async () => {
    const { fixture, el } = await montar();

    el.querySelectorAll<HTMLButtonElement>('tbody button')[0].click();
    await assentar(fixture);

    http.expectOne('/admin/users/1/role').flush('Não é possível rebaixar o último admin', {
      status: 400,
      statusText: 'Bad Request',
    });
    await assentar(fixture);

    expect(el.querySelector('.login-message')?.textContent).toContain('último admin');
  });
});
