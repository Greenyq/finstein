/** Last line of defence against an LLM switching to rubles merely because the reply is Russian. */
export function enforceCurrency(text: string, currency: string): string {
  const code = currency.toUpperCase() === "USD" ? "USD" : "CAD";
  return text
    .replace(/₽\s?/g, "$")
    .replace(/\bRUB\b/gi, code)
    .replace(/\s*(?:российских\s+)?руб(?:лей|ля|ль|\.)?/gi, ` ${code}`);
}
