"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, Phone, Search, X } from "lucide-react";
import { categories, categoryPath, matchesSearch, products } from "@/lib/catalog";
import { store } from "@/lib/store";
import { CategoryMenu } from "./header";
import { useShop } from "./shop-context";
import { CartDrawer, ProductDetail } from "./shopping";

function MobileMenu() {
  const { show } = useShop();
  const close = () => show(null);
  return <div className="mobile-menu">
    <h2 id="dialog-title">Menu</h2>
    <nav aria-label="Mobile navigation">
      <Link href="/" onClick={close}>Home</Link>
      <Link href="/#about" onClick={close}>About</Link>
      <Link href="/#categories" onClick={close}>Categories</Link>
      <CategoryMenu close={close} />
      <Link href="/#gallery" onClick={close}>Store Gallery</Link>
      <Link href="/#contact" onClick={close}>Contact</Link>
      <a href={store.tel} className="mobile-phone"><Phone size={16} />{store.phone}</a>
    </nav>
  </div>;
}

function SearchPanel() {
  const [value, setValue] = useState("");
  const { show } = useShop();
  const router = useRouter();
  const q = value.trim();
  const matches = q ? products.filter(p => matchesSearch(p, q)) : [];
  const href = q ? `/shop?q=${encodeURIComponent(q)}` : "/shop";

  return <div className="search-panel">
    <h2 id="dialog-title">Search the store</h2>
    <form onSubmit={e => { e.preventDefault(); show(null); router.push(href); }}>
      <Search size={21} />
      <input data-initial-focus type="search" aria-label="Search by product or category" placeholder="Search products or categories…" value={value} onChange={e => setValue(e.target.value)} />
      <button type="submit" className="icon-button" aria-label="Show results"><ArrowRight /></button>
    </form>
    {q ? <>
      <p role="status" className="menu-kicker">{matches.length} {matches.length === 1 ? "product" : "products"} found</p>
      {!matches.length && <p className="no-matches">Try a different spelling or look for a category like “Fashion”.</p>}
      <div className="search-hits">
        {matches.slice(0, 8).map(p => <button key={p.id} onClick={() => show(p)}>
          <Image src={p.image} alt="" width={53} height={53} unoptimized />
          <span>{p.name}<small>{p.categoryName} · {p.subcategoryName}</small></span><ChevronRight size={16} />
        </button>)}
      </div>
    </> : <>
      <p className="menu-kicker">Browse categories</p>
      <div className="search-categories">{categories.map(c => <Link key={c.id} onClick={() => show(null)} href={categoryPath(c.id)}>{c.name}</Link>)}</div>
    </>}
    <Link className="menu-all" href={matches.length ? href : "/shop"} onClick={() => show(null)}>{matches.length ? `View all ${matches.length} ${matches.length === 1 ? "result" : "results"}` : "Shop all products"} <ArrowRight size={17} /></Link>
  </div>;
}

export function ShopPanels() {
  const { show, panel } = useShop();
  const modal = useRef<HTMLDialogElement>(null);
  const kind = typeof panel === "string" ? panel : panel ? "detail" : "";

  useEffect(() => {
    const dialog = modal.current;
    if (!dialog || !kind) return;
    dialog.showModal();
    (dialog.querySelector<HTMLElement>("[data-initial-focus]") ?? dialog.querySelector<HTMLButtonElement>(".close-panel"))?.focus({ preventScroll: true });
    return () => dialog.close();
  }, [kind]);

  if (!panel) return null;
  return (
    <dialog ref={modal} aria-labelledby="dialog-title" data-lenis-prevent className={`panel panel-${kind}`}
      onCancel={event => { event.preventDefault(); show(null); }}
      onClick={event => { if (event.target === event.currentTarget) show(null); }}>
      <div className="panel-inner">
        <button type="button" aria-label="Close" className="icon-button close-panel" onClick={() => show(null)}><X size={21} /></button>
        {panel === "cart" ? <CartDrawer /> : panel === "menu" ? <MobileMenu /> : panel === "search" ? <SearchPanel /> : <ProductDetail key={panel.id} product={panel} />}
      </div>
    </dialog>
  );
}
