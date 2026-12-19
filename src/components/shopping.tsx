"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Box, ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { type Product, categoryPath } from "@/lib/catalog";
import { cartLines, enquiryLink, maxQuantity, money, orderLink, subtotal } from "@/lib/ordering";
import { productView } from "@/lib/product-views";
import { WhatsAppIcon } from "./marks";
import { ProductMedia } from "./product-media";
import { useShop } from "./shop-context";

function Quantity({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  return (
    <div className="quantity" role="group" aria-label={`Quantity for ${name}`}>
      <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label={`Decrease ${name} quantity`}><Minus size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" disabled={value >= maxQuantity} onClick={() => onChange(value + 1)} aria-label={`Increase ${name} quantity`}><Plus size={16} /></button>
    </div>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const { show, add } = useShop();
  return (
    <article className="product-card" data-sku={p.id}>
      <button className="product-view" aria-label={`View ${p.name}, ${p.subcategoryName}`} onClick={() => show(p)}>
        <span className="product-image"><Image src={p.image} alt={`${p.name} — ${p.subcategoryName}`} width={384} height={384} unoptimized /></span>
        {productView(p.id) && <span className="product-3d-hint" aria-hidden="true"><Box size={14} />3D</span>}
        <span className="product-meta">{p.categoryName} <span>·</span> {p.subcategoryName}</span>
        <span className="product-name">{p.name}</span>
        <span className="product-description">{p.description}</span>
        {p.price !== null && <strong>{money(p.price)}</strong>}
      </button>
      <a className="card-enquire" title="Enquire on WhatsApp" aria-label={`WhatsApp enquiry about ${p.name}`} href={enquiryLink(p)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={21} /></a>
      <div className="card-buttons">
        <button className="btn btn-outline" onClick={() => add(p.id)}><ShoppingBag size={15} />Add to Cart</button>
        <a className="btn btn-gold" href={orderLink([{ product: p, quantity: 1 }])} target="_blank" rel="noopener noreferrer">Buy Now<ArrowRight size={15} /></a>
      </div>
    </article>
  );
}

export function ProductDetail({ product: p }: { product: Product }) {
  const { show, add } = useShop();
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="product-detail">
      <ProductMedia product={p} />
      <div className="detail-info">
        <div className="detail-path">
          <Link onClick={() => show(null)} href={categoryPath(p.categoryId)}>{p.categoryName}</Link>
          <ChevronRight size={13} />
          <Link onClick={() => show(null)} href={categoryPath(p.categoryId, p.subcategoryId)}>{p.subcategoryName}</Link>
        </div>
        <h2 id="dialog-title">{p.name}</h2>
        <p>{p.description}</p>
        <div className="detail-price">{p.price === null ? "Price on request" : money(p.price)}</div>
        <div className="detail-quantity"><span>Quantity</span><Quantity value={quantity} onChange={setQuantity} name={p.name} /></div>
        <div className="detail-actions">
          <button className="btn btn-outline" onClick={() => add(p.id, quantity)}><ShoppingBag size={17} />Add to Cart</button>
          <a className="btn btn-gold" href={orderLink([{ product: p, quantity }])} target="_blank" rel="noopener noreferrer">Buy Now<ArrowRight size={17} /></a>
        </div>
        <a className="btn btn-outline enquire-link" href={enquiryLink(p)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} /> WhatsApp Enquiry</a>
        <small>{p.isIllustration ? "Illustrative image. " : ""}Our team can share current photos, availability and delivery details on WhatsApp.</small>
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { show, cart, count, change } = useShop();
  const pathname = usePathname();
  const items = cartLines(cart);
  const total = subtotal(items);
  return (
    <div className="cart-content">
      <h2 id="dialog-title">Your Cart <span>({count})</span></h2>
      {items.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={54} strokeWidth={1.2} />
          <h3>Your cart is empty</h3>
          <p>Find something special from Vrindavan.</p>
          <Link className="btn btn-gold" href="/shop" onClick={() => show(null)}>Explore Collection <ArrowRight size={18} /></Link>
        </div>
      ) : <>
        <div className="cart-items">
          {items.map(({ product: p, quantity }) => (
            <div className="cart-item" key={p.id}>
              <button className="cart-thumb" onClick={() => show(p)} aria-label={`View ${p.name}`}><Image src={p.image} alt={p.name} width={94} height={94} unoptimized /></button>
              <div className="item-info">
                <span>{p.categoryName} · {p.subcategoryName}</span>
                <h3>{p.name}</h3>
                {p.price !== null && <b>{money(p.price * quantity)}</b>}
                <Quantity value={quantity} name={p.name} onChange={n => change(p.id, n)} />
              </div>
              <button className="icon-button remove" onClick={() => change(p.id, 0)} title="Remove" aria-label={`Remove ${p.name}`}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <div className="subtotal" aria-live="polite"><span>Subtotal</span><span>{total === null ? "On request" : money(total)}</span></div>
          <p>We’ll confirm {total === null ? "prices, " : ""}availability, payment and delivery on WhatsApp.</p>
          <a className="btn btn-gold" target="_blank" rel="noopener noreferrer" href={orderLink(items)}><WhatsAppIcon size={21} /> Proceed on WhatsApp</a>
          {pathname === "/" ? <Link className="continue" href="/shop" onClick={() => show(null)}>Continue Shopping</Link> : <button className="continue" onClick={() => show(null)}>Continue Shopping</button>}
        </div>
      </>}
    </div>
  );
}
