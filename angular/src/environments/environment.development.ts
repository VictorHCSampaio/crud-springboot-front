/**
 * Configuração de desenvolvimento.
 *
 * O backend (crud-produtos) sobe com SSL na porta 8443 nos perfis local/dev.
 * Como o certificado é autoassinado, é preciso abrir https://localhost:8443 uma
 * vez no navegador e aceitar o certificado para que as chamadas funcionem.
 */
export const environment = {
  production: false,
  apiUrl: 'https://localhost:8443',
};
