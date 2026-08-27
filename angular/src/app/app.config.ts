import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { apiInterceptor } from './core/interceptors/api-interceptor';

/**
 * Exportado para que os testes de rota usem a mesma configuração da aplicação.
 * `withComponentInputBinding` é o que vincula params, query string e `data` da
 * rota aos inputs dos componentes — sem ele, telas como a de retorno do
 * pagamento ficam sem conteúdo.
 */
export const routerProviders = provideRouter(
  routes,
  withComponentInputBinding(),
  withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    routerProviders,
    provideHttpClient(withInterceptors([apiInterceptor])),
  ],
};
