/**
 * Destino pós-autenticação vindo da query string.
 * URLs absolutas são descartadas para não virarem redirect aberto.
 */
export function destinoSeguro(redirect: string | undefined, padrao: string): string {
  if (redirect && !redirect.startsWith('http') && !redirect.includes('://')) {
    return redirect;
  }
  return padrao;
}
