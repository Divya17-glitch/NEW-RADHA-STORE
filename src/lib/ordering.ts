import { byId, type Product } from "./catalog";
import { store, whatsapp } from "./store";

export type Cart = Record<string, number>;
export type CartLine = { product: Product; quantity: number };
export const maxQuantity = 999;

export function validCart(input: unknown): input is Cart {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  return Object.entries(input).every(([id, count]) =>
    byId.has(id) && Number.isInteger(count) && count > 0 && count <= maxQuantity,
  );
}

export function setQuantity(cart: Cart, id: string, quantity: number): Cart {
  if (!byId.has(id) || !Number.isSafeInteger(quantity) || quantity < 0) return cart;
  const next = { ...cart };
  if (quantity === 0) delete next[id];
  else next[id] = Math.min(maxQuantity, quantity);
  return next;
}

export function cartLines(cart: Cart): CartLine[] {
  return Object.entries(cart).flatMap(([id, quantity]) => {
    const product = byId.get(id);
    return product ? [{ product, quantity }] : [];
  });
}

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 });
export const money = (price: number) => currency.format(price);
export function subtotal(items: CartLine[]) {
  if (!items.length) return null;
  let paise = 0;
  for (const { product: { price }, quantity } of items) {
    // An unknown price is not zero. Never label a partial sum as a subtotal.
    if (price === null || !Number.isFinite(price) || price < 0) return null;
    paise += Math.round(price * 100) * quantity;
  }
  return paise / 100;
}

export const enquiryLink = (p: Product) =>
  whatsapp(`Hello ${store.name}, I would like to enquire about ${p.whatsAppLabel}. Could you share the current price, photos and availability?`);

export function orderLink(items: CartLine[]) {
  const lines = items.map(({ product, quantity }, index) => {
    const price = product.price === null ? "" : ` · ${money(product.price)} each`;
    return `${index + 1}. ${product.whatsAppLabel}\nQuantity: ${quantity}${price}`;
  });
  const total = subtotal(items);
  return whatsapp([
    `Hello ${store.name}, I would like to order:`,
    ...lines,
    total === null ? "" : `Subtotal: ${money(total)}`,
    "Please confirm availability, pricing, payment and delivery details. Thank you!",
  ].filter(Boolean).join("\n\n"));
}
