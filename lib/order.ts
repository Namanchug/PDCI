import { getVariantPrice } from "@/lib/pricing";

// Server-side cart validation and pricing, shared by /api/razorpay and
// /api/verify-payment so both always compute the same amount from the same rules.

export const MAX_CART_LINES = 50;
export const MAX_LINE_QTY = 100;

export type CartLine = {
  id: string;
  quantity: number;
  color?: string;
  size?: string;
};

export type PricedLine = CartLine & { name: string; price: number };

export type ProductRow = {
  id: string;
  name: string;
  base_price: number;
  colors: string[] | null;
  sizes: string[] | null;
  variant_prices: Record<string, number> | null;
};

export const PRODUCT_PRICING_COLUMNS =
  "id, name, base_price, colors, sizes, variant_prices";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function optionalString(value: unknown): string | undefined | null {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || value.length > 100) return null;
  return value;
}

/** Validates the shape of client-supplied cart lines. Rejects rather than coerces. */
export function parseCartItems(raw: unknown): Result<CartLine[]> {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Cart is empty or invalid" };
  }
  if (raw.length > MAX_CART_LINES) {
    return { ok: false, error: "Too many items in cart" };
  }

  const lines: CartLine[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid cart item" };
    }
    const { id, quantity, color, size } = item as Record<string, unknown>;

    if (typeof id !== "string" || id.length === 0 || id.length > 64) {
      return { ok: false, error: "Invalid product id" };
    }
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_LINE_QTY
    ) {
      return {
        ok: false,
        error: `Quantity must be a whole number from 1 to ${MAX_LINE_QTY}`,
      };
    }
    const c = optionalString(color);
    const s = optionalString(size);
    if (c === null || s === null) {
      return { ok: false, error: "Invalid product option" };
    }

    lines.push({ id, quantity, color: c, size: s });
  }
  return { ok: true, value: lines };
}

/**
 * Prices validated cart lines against database rows. Every product must exist and
 * every chosen color/size must be one the product actually offers — otherwise an
 * invented variant would silently fall back to base_price.
 */
export function priceCart(
  lines: CartLine[],
  products: ProductRow[],
): Result<{
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
}> {
  const priced: PricedLine[] = [];

  for (const line of lines) {
    const product = products.find((p) => p.id === line.id);
    if (!product) {
      return { ok: false, error: "A product in your cart is no longer available" };
    }
    if (line.color !== undefined && !(product.colors ?? []).includes(line.color)) {
      return { ok: false, error: `Invalid colour for ${product.name}` };
    }
    if (line.size !== undefined && !(product.sizes ?? []).includes(line.size)) {
      return { ok: false, error: `Invalid option for ${product.name}` };
    }

    const price = getVariantPrice(product, line.color, line.size);
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      return { ok: false, error: `Price unavailable for ${product.name}` };
    }

    priced.push({ ...line, name: product.name, price });
  }

  const subtotal = priced.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const shipping = getShipping(subtotal);
  return {
    ok: true,
    value: { lines: priced, subtotal, shipping, total: subtotal + shipping },
  };
}

export function getShipping(subtotal: number): number {
  if (subtotal >= 2500) return 0;
  if (subtotal >= 2000) return 250;
  if (subtotal >= 1000) return 200;
  return 100;
}
