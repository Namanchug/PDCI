export function getVariantPrice(
  product: {
    base_price: number;
    variant_prices?: Record<string, number> | null;
  },
  color?: string,
  size?: string,
): number {
  const prices = product.variant_prices ?? {};
  const combo = [color, size].filter(Boolean).join("-");

  const candidates = [combo, size, color];
  for (const key of candidates) {
    if (key && typeof prices[key] === "number") return prices[key];
  }
  return product.base_price;
}

export function getLowestPrice(product: {
  base_price: number;
  variant_prices?: Record<string, number> | null;
}): number {
  const values = Object.values(product.variant_prices ?? {}).filter(
    (v) => typeof v === "number",
  );
  return values.length ? Math.min(...values) : product.base_price;
}
