// These are additional views of existing SKUs, not separate catalogue rows.
const views = {
  pw28: { kind: "bell", title: "Hand Bell-Ghanti" },
  pw29: { kind: "thali", title: "Puja Thali" },
  pw31: { kind: "lamp", title: "Lotus Oil Lamp" },
} as const;

export type ProductView = (typeof views)[keyof typeof views];
export function productView(sku: string): ProductView | undefined {
  return Object.hasOwn(views, sku) ? views[sku as keyof typeof views] : undefined;
}
