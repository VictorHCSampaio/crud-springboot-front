import { Routes } from '@angular/router';
import { adminGuard, fullAuthGuard } from './core/guards/auth-guard';
import { CenteredShell } from './layout/centered-shell';

/** Carrega o componente de retorno do Mercado Pago com o desfecho recebido. */
const retornoPagamento = () =>
  import('./features/pagamento/retorno-pagamento').then((m) => m.RetornoPagamento);

/**
 * Telas da loja e de autenticação montam o próprio shell (StoreShell/AuthShell
 * recebem conteúdo projetado) e ficam no nível raiz.
 *
 * Telas de painel e institucionais ficam sob CenteredShell, que aplica a
 * centralização. Esse bloco vem por último porque seu curinga `**` captura
 * qualquer rota não reconhecida acima.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'loja' },

  {
    path: 'loja',
    title: 'Dona Bonita',
    loadComponent: () => import('./features/loja/loja').then((m) => m.Loja),
  },
  {
    path: 'produto/:id',
    title: 'Produto',
    loadComponent: () => import('./features/loja/produto-detalhe').then((m) => m.ProdutoDetalhe),
  },
  {
    path: 'carrinho',
    title: 'Carrinho',
    loadComponent: () => import('./features/carrinho/carrinho').then((m) => m.Carrinho),
  },
  {
    path: 'checkout',
    title: 'Checkout',
    canActivate: [fullAuthGuard],
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'meus-pedidos',
    title: 'Meus pedidos',
    canActivate: [fullAuthGuard],
    loadComponent: () => import('./features/pedidos/meus-pedidos').then((m) => m.MeusPedidos),
  },

  {
    path: 'login',
    title: 'Login',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'cadastro',
    title: 'Criar Conta',
    loadComponent: () => import('./features/auth/cadastro').then((m) => m.Cadastro),
  },
  {
    path: '2fa',
    title: 'Validação 2FA',
    loadComponent: () => import('./features/auth/dois-fatores').then((m) => m.DoisFatores),
  },
  {
    path: 'resetar-senha',
    title: 'Resetar Senha',
    loadComponent: () => import('./features/auth/resetar-senha').then((m) => m.ResetarSenha),
  },

  // Os três desfechos do Mercado Pago compartilham o mesmo componente; só o
  // conteúdo muda, e vem do `data` da rota.
  {
    path: 'pagamento/sucesso',
    title: 'Pagamento aprovado',
    loadComponent: retornoPagamento,
    data: {
      icone: 'fa-check-circle',
      titulo: 'Pagamento aprovado',
      subtitulo: 'Obrigado pela compra! Seu pedido está sendo processado.',
      acaoRotulo: 'Ver meus pedidos',
      acaoRota: '/meus-pedidos',
    },
  },
  {
    path: 'pagamento/pendente',
    title: 'Pagamento pendente',
    loadComponent: retornoPagamento,
    data: {
      icone: 'fa-clock',
      titulo: 'Pagamento pendente',
      subtitulo:
        'Estamos aguardando a confirmação do pagamento. Você pode acompanhar em Meus pedidos.',
      acaoRotulo: 'Ver meus pedidos',
      acaoRota: '/meus-pedidos',
    },
  },
  {
    path: 'pagamento/falha',
    title: 'Pagamento não concluído',
    loadComponent: retornoPagamento,
    data: {
      icone: 'fa-times-circle',
      titulo: 'Pagamento não concluído',
      subtitulo: 'O pagamento falhou ou foi cancelado. Você pode tentar novamente.',
      acaoRotulo: 'Voltar ao carrinho',
      acaoRota: '/carrinho',
    },
  },

  {
    path: '',
    component: CenteredShell,
    children: [
      {
        path: 'privacidade',
        title: 'Política de Privacidade',
        loadComponent: () =>
          import('./features/institucional/privacidade').then((m) => m.Privacidade),
      },
      {
        path: 'admin',
        canActivateChild: [adminGuard],
        children: [
          {
            path: '',
            title: 'Estoque (Admin)',
            loadComponent: () =>
              import('./features/admin/estoque-lista').then((m) => m.EstoqueLista),
          },
          {
            path: 'produtos/novo',
            title: 'Cadastrar Produto',
            loadComponent: () => import('./features/admin/produto-novo').then((m) => m.ProdutoNovo),
          },
          {
            path: 'produtos/:id/editar',
            title: 'Editar Produto',
            loadComponent: () =>
              import('./features/admin/produto-editar').then((m) => m.ProdutoEditar),
          },
          {
            path: 'usuarios',
            title: 'Administração de usuários',
            loadComponent: () => import('./features/admin/usuarios').then((m) => m.Usuarios),
          },
        ],
      },
      {
        path: '**',
        title: 'Página não encontrada',
        loadComponent: () => import('./features/nao-encontrada').then((m) => m.NaoEncontrada),
      },
    ],
  },
];
