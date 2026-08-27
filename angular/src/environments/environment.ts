/**
 * Configuração de produção.
 *
 * `apiUrl` vazio = mesma origem: o build do Angular é copiado para
 * `src/main/resources/static` do backend e as chamadas usam caminhos relativos.
 */
export const environment = {
  production: true,
  apiUrl: '',
};
