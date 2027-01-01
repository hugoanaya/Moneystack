/** Reads a typed amount such as "12.50" or "$1,012.35" as cents. Returns null if it isn't a positive amount. */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[$,\s]/g, "");
  if (!/^(\d{1,9}(\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null;
  return Math.round(Number(text) * 100) || null;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}
