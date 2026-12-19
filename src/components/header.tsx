"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Headset, Menu, RefreshCcw, Search, ShoppingBag, Truck } from "lucide-react";
import { categories, categoryPath } from "@/lib/catalog";
import { store, supportUrl } from "@/lib/store";
import { Brand, WhatsAppIcon } from "./marks";
import { useShop } from "./shop-context";

function AnnouncementBar() {
  return (
    <div className="announcement" aria-label="Delivery, returns and helpline">
      <div className="marquee">
        {[0, 1].map(i => <div className="notices" key={i} aria-hidden={i ? true : undefined}>
          <span><Truck />Free delivery on orders above ₹499</span>
          <i aria-hidden="true">✦</i>
          <a tabIndex={i ? -1 : 0} href={store.tel}><Headset />Helpline: {store.phone} ({store.helplineHours})</a>
          <i aria-hidden="true">✦</i>
          <span><RefreshCcw />Easy 7-day returns &amp; exchanges</span>
          <i aria-hidden="true">✦</i>
        </div>)}
      </div>
    </div>
  );
}

export function CategoryMenu({ close }: { close: () => void }) {
  return (
    <div className="category-menu">
      {categories.map(category => (
        <Link key={category.id} href={categoryPath(category.id)} onClick={close}>
          <Image src={category.image} width={38} height={38} alt="" unoptimized />{category.name}<ArrowRight />
        </Link>
      ))}
      <Link className="menu-all" href="/shop" onClick={close}>Shop all products <ArrowRight /></Link>
    </div>
  );
}

function WhatsAppButton({ shopping }: { shopping: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const button = link.current;
    if (!shopping || !button) return;
    let lift = 0;
    // Only sample the button footprint, never rescan a grid of 138 products on
    // scroll. Let action rows pass underneath without covering a tap target.
    function place() {
      if (!button) return;
      const box = button.getBoundingClientRect();
      const base = box.top + lift;
      let y = base;
      if (window.innerWidth < 1200) {
        const x = box.left + 8;
        const avoid = ".card-buttons,.card-enquire,.filter-fields,.clear-filters,.subcategory-pills,.product-meta,.product-name";
        for (let i = 0; i < 3; i++) {
          let top = y;
          for (const sample of [y - 5, y + box.height / 2, y + box.height + 5]) {
            const item = document.elementsFromPoint(x, sample).find(el => el.matches(avoid));
            if (item) top = Math.min(top, item.getBoundingClientRect().top - box.height - 9);
          }
          if (top === y || top < 90) break;
          y = top;
        }
      }
      lift = base - y;
      button.style.translate = `0 -${lift}px`;
    }
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      button.style.removeProperty("translate");
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [shopping]);
  return <a ref={link} className={`floating-whatsapp${shopping ? " shopping-support" : ""}`} aria-label="Get WhatsApp support" href={supportUrl} title="Chat with Radha Store" target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={31} /></a>;
}

export function Header() {
  const pathname = usePathname();
  const { count, show, panel } = useShop();
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setStuck(y > 24);
      if (pathname !== "/") return;
      const threshold = window.innerHeight * 0.38;
      const at = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < threshold;
      setActive(at("contact") ? "contact" : at("about") ? "about" : at("categories") ? "categories" : "home");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const current = pathname === "/" ? active : "categories";
  return <>
    <header className={`site-header${stuck ? " stuck" : ""}${pathname === "/" ? " on-home" : ""}`}>
      <AnnouncementBar />
      <div className="navigation">
        <div className="nav-inner">
          <button type="button" className="icon-button mobile-trigger" onClick={() => show("menu")} aria-label="Open navigation"><Menu /></button>
          <Brand />
          <nav aria-label="Main navigation" className="desktop-nav">
            <Link className={`nav-link ${current === "home" ? "active" : ""}`} href="/">Home</Link>
            <Link className={`nav-link ${current === "about" ? "active" : ""}`} href="/#about">About</Link>
            <div className="nav-dropdown" ref={box}>
              <button type="button" className={`nav-link ${open || current === "categories" ? "active" : ""}`} ref={trigger} aria-expanded={open} onClick={() => setOpen(!open)}>Categories<ChevronDown size={14} /></button>
              {open && <div className="dropdown-content" data-lenis-prevent>
                <Link className="menu-kicker" href="/#categories" onClick={() => setOpen(false)}>Explore categories <ArrowRight size={16} /></Link>
                <CategoryMenu close={() => setOpen(false)} />
              </div>}
            </div>
            <Link className={`nav-link ${current === "contact" ? "active" : ""}`} href="/#contact">Contact</Link>
          </nav>
          <div className="nav-tools">
            <button className="icon-button" aria-label="Search products" onClick={() => show("search")}><Search /></button>
            <span className="nav-divider" />
            <button className="icon-button cart-trigger" aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => show("cart")}>
              <ShoppingBag /><span aria-live="polite" className="cart-count">{count}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
    {!panel && <WhatsAppButton shopping={pathname !== "/"} />}
  </>;
}
