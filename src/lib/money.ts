/** Reads a typed amount such as "12.50" or "$1,012.35" as cents. Returns null if it isn't a positive amount. */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[$,\s]/g, "");
  if (!/^(\d{1,9}(\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null;
  return Math.round(Number(text) * 100) || null;
}

/** The reverse of parseAmount, for filling in an amount field: 101235 becomes "1012.35". */
export function toAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}
