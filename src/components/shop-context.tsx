"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "@/lib/catalog";
import { type Cart, setQuantity, validCart } from "@/lib/ordering";

export type Panel = "cart" | "menu" | "search" | Product | null;
type Context = {
  cart: Cart;
  count: number;
  panel: Panel;
  show: (panel: Panel) => void;
  add: (id: string, quantity?: number) => void;
  change: (id: string, quantity: number) => void;
};

type Snapshot = { items: Cart; pending: boolean };
const ShopContext = createContext<Context | null>(null);
// Retain carts saved by earlier versions of the storefront.
const key = "radha.cart.v1";

function readCart(): Snapshot | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (validCart(saved?.items)) return { items: saved.items, pending: saved.pending === true };
  } catch { /* Storage may be disabled or contain invalid data. */ }
  return null;
}

function cacheCart(snapshot: Snapshot) {
  try { localStorage.setItem(key, JSON.stringify(snapshot)); } catch { /* Keep the in-memory cart. */ }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [panel, show] = useState<Panel>(null);
  const current = useRef<Snapshot>({ items: {}, pending: false });
  const canSync = useRef(false);
  const saves = useRef(Promise.resolve());

  // Synchronization is optional. Serialize writes; an earlier response must
  // never overwrite a newer edit or clear the pending flag for that edit.
  function sync(snapshot: Snapshot) {
    if (!canSync.current) return;
    saves.current = saves.current.then(async () => {
      if (!canSync.current || snapshot !== current.current) return;
      try {
        const res = await fetch("/api/cart", {
          method: "PUT", body: JSON.stringify(snapshot.items), keepalive: true,
          headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(10000),
        });
        const data = res.ok ? await res.json() : null;
        if (data?.storage !== "postgres" || data.persisted !== true) {
          canSync.current = false;
          return;
        }
        if (snapshot === current.current) {
          current.current = { items: snapshot.items, pending: false };
          cacheCart(current.current);
        }
      } catch { canSync.current = false; }
    });
  }

  useEffect(() => {
    let generation = 0;
    const restore = () => {
      const local = readCart();
      if (local) {
        current.current = local;
        setCart(local.items);
      }
    };
    const connect = async () => {
      const request = ++generation;
      const initial = current.current;
      try {
        const res = await fetch("/api/cart", { cache: "no-store", signal: AbortSignal.timeout(8000) });
        const data = res.ok ? await res.json() : null;
        if (request !== generation) return;
        canSync.current = data?.storage === "postgres";
        if (!canSync.current) return;
        if (current.current.pending) {
          // Includes an empty cart after an offline removal.
          sync(current.current);
        } else if (current.current === initial) {
          if (validCart(data.items)) {
            current.current = { items: data.items, pending: false };
            cacheCart(current.current);
            setCart(data.items);
          } else if (data.items === null && Object.keys(initial.items).length) {
            // A previous server cookie expired, but this browser still has a cart.
            current.current = { items: initial.items, pending: true };
            cacheCart(current.current);
            sync(current.current);
          }
        }
      } catch { if (request === generation) canSync.current = false; }
    };
    const onStorage = (event: StorageEvent) => { if (event.key === key) restore(); };
    restore();
    void connect();
    window.addEventListener("online", connect);
    window.addEventListener("storage", onStorage);
    return () => {
      generation++;
      window.removeEventListener("online", connect);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function change(id: string, quantity: number) {
    const items = setQuantity(current.current.items, id, quantity);
    if (items === current.current.items) return;
    current.current = { items, pending: true };
    cacheCart(current.current);
    setCart(items);
    sync(current.current);
  }
  function add(id: string, quantity = 1) {
    change(id, (current.current.items[id] || 0) + quantity);
    show("cart");
  }
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return <ShopContext.Provider value={{ cart, count, panel, show, add, change }}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("ShopProvider is missing");
  return context;
}
