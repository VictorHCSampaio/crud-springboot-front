/** Formata um valor numérico como moeda brasileira. */
export function formatBRL(valor: number | null | undefined): string {
  return Number(valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Calcula o parcelamento a partir do preço real (sem descontos fictícios):
 * até 10x, respeitando parcela mínima de R$ 5,00.
 * Retorna string vazia quando não vale a pena parcelar.
 */
export function textoParcelamento(preco: number | null | undefined): string {
  const valor = Number(preco) || 0;
  if (valor <= 0) {
    return '';
  }

  const maxParcelas = Math.min(10, Math.floor(valor / 5));
  if (maxParcelas < 2) {
    return '';
  }

  return `em até ${maxParcelas}x de ${formatBRL(valor / maxParcelas)} sem juros`;
}
