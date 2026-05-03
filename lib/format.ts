/**
 * Formata um valor em Kwanzas com separador de milhares.
 * Usa pt-AO como locale preferido; faz fallback para pt-PT e depois
 * para formatação manual caso o browser não suporte o locale.
 * Evita o RangeError que ocorre em alguns browsers Android/iOS.
 */
export function formatKz(amount: number): string {
  // Tenta pt-AO (ex: "36 000")
  try {
    return amount.toLocaleString('pt-AO')
  } catch { /* locale não suportado */ }

  // Fallback: pt-PT (ex: "36.000") → substitui ponto por espaço para manter visual
  try {
    return amount.toLocaleString('pt-PT').replace(/\./g, ' ')
  } catch { /* também não suportado */ }

  // Último recurso: formatação manual com espaço como separador de milhares
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
