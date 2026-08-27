import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Auth } from '../services/auth';

/**
 * Etapa de sessão exigida pelas rotas protegidas: senha validada e 2FA
 * concluído. Redireciona preservando o destino em `redirect`.
 */
function checarSessao(auth: Auth, router: Router, url: string): true | UrlTree {
  if (!auth.primaryAuth()) {
    return router.createUrlTree(['/login'], { queryParams: { redirect: url } });
  }

  if (!auth.fullAuth()) {
    return router.createUrlTree(['/2fa'], { queryParams: { redirect: url } });
  }

  return true;
}

/** Exige sessão completa (senha + 2FA). */
export const fullAuthGuard: CanActivateFn = (_route, state) =>
  checarSessao(inject(Auth), inject(Router), state.url);

/**
 * Exige sessão completa e ROLE_ADMIN. A role é reconfirmada no backend a cada
 * navegação, para que o valor em localStorage não sirva de escalada de privilégio.
 */
export const adminGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  const sessao = checarSessao(auth, router, state.url);
  if (sessao !== true) {
    return sessao;
  }

  const perfil = await auth.carregarPerfil();
  return perfil?.role === 'ADMIN' ? true : router.createUrlTree(['/loja']);
};
