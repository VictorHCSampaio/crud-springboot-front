import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Prefixa caminhos relativos com a base da API e envia os cookies de sessão,
 * necessários para o fluxo de login + 2FA do backend.
 *
 * Substitui o `apiFetch` de scripts/config.js.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (/^https?:\/\//i.test(req.url)) {
    return next(req);
  }

  const path = req.url.startsWith('/') ? req.url : `/${req.url}`;
  return next(req.clone({ url: `${environment.apiUrl}${path}`, withCredentials: true }));
};
