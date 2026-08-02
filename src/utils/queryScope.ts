/** High-value comparisons must always use the complete history, even if the AI parser is uncertain. */
export function looksLikeAllHistoryQuery(text: string): boolean {
  return /(за\s+вс[её]\s+время|вся\s+история|все\s+месяц|по\s+всем\s+месяц|сам(?:ый|ого|ом)\s+дорог|лучш(?:ий|его)\s+месяц|худш(?:ий|его)\s+месяц|all[ -]?time|all\s+history|all\s+months|most\s+expensive\s+month|best\s+month|worst\s+month|compare\s+all\s+months)/i.test(text);
}
