"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, RotateCcw, Search, SearchX } from "lucide-react";
import { categories, categoryPath, inSubcategory, matchesSearch, products, subcategoryFilters } from "@/lib/catalog";
import { ProductCard } from "./shopping";

export type Query = Record<string, string | string[] | undefined>;
const value = (q: Query, key: string) => typeof q[key] === "string" ? q[key] : "";

export function CategoryShoppingPage({ initialCategory = "", query }: { initialCategory?: string; query: Query }) {
  const router = useRouter();
  const [filters, setFilters] = useState(() => ({
    category: initialCategory,
    sub: subcategoryFilters.find(s => s.id === value(query, "subcategory") && (!initialCategory || initialCategory === s.categoryId))?.id ?? "",
    q: value(query, "q"), min: value(query, "min"), max: value(query, "max"),
  }));
  const { category, sub, q, min, max } = filters;
  const selected = categories.find(c => c.id === category);
  const options = subcategoryFilters.filter(s => !category || s.categoryId === category);
  const inCollection = products.filter(p => !category || p.categoryId === category);
  const pricesExist = inCollection.some(p => p.price !== null);
  const results = inCollection.filter(p => inSubcategory(p, sub) && matchesSearch(p, q)
    && (!pricesExist || ((!min || (p.price !== null && p.price >= Number(min))) && (!max || (p.price !== null && p.price <= Number(max))))));
  const groups = options.filter(s => !s.parentId).map(s => ({ ...s, items: results.filter(p => p.subcategoryId === s.id) })).filter(s => s.items.length);

  function update(changes: Partial<typeof filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    const params = new URLSearchParams();
    if (next.sub) params.set("subcategory", next.sub);
    if (next.q) params.set("q", next.q);
    if (next.min) params.set("min", next.min);
    if (next.max) params.set("max", next.max);
    const url = categoryPath(next.category) + (params.size ? `?${params}` : "");
    if (next.category !== category) router.push(url, { scroll: false });
    else window.history.replaceState(null, "", url);
  }
  const reset = () => update({ sub: "", q: "", min: "", max: "", category: "" });
  const setSub = (id: string) => update({ sub: id, category: options.find(s => s.id === id)?.categoryId ?? category });
  return (
    <div className="catalogue">
      <section className="collection-hero">
        <Image className="collection-backdrop" key={category} src={selected?.image ?? "/collections/about.webp"} alt="" width={760} height={760} unoptimized priority />
        <div className="wrap">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link><ChevronRight />{selected ? <><Link href="/shop">All Products</Link><ChevronRight /><span>{selected.name}</span></> : <span>All Products</span>}
          </nav>
          <h1>{selected?.name ?? "All Products"}</h1>
          <p>{selected?.description ?? "Explore our complete collection of devotional, fashion and lifestyle pieces."}</p>
        </div>
      </section>
      <div className="wrap shop-body">
        <section className="filters" aria-label="Product filters">
          <div className="filter-fields">
            <label className="filter-input"><Search size={20} /><input type="search" aria-label="Search products" value={q} onChange={e => update({ q: e.target.value })} placeholder="Search products or categories…" /></label>
            <label className="filter-select">
              <select value={category} aria-label="Main category" onChange={e => update({ category: e.target.value, sub: "", min: "", max: "" })}>
                <option value="">All categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select><ChevronDown />
            </label>
            <label className="filter-select">
              <select value={sub} aria-label="Subcategory" onChange={e => setSub(e.target.value)}>
                <option value="">All subcategories</option>
                {categories.filter(c => !category || c.id === category).map(c => (
                  <optgroup label={c.name} key={c.id}>
                    {options.filter(s => s.categoryId === c.id).map(s => <option key={s.id} value={s.id}>{s.parentId ? "↳ " : ""}{s.name}</option>)}
                  </optgroup>
                ))}
              </select><ChevronDown />
            </label>
            <button onClick={reset} className="clear-filters"><RotateCcw size={15} />Clear Filters</button>
          </div>
          {pricesExist && <div className="price-filter">Price (₹)
            <input type="number" min="0" value={min} onChange={e => update({ min: e.target.value })} aria-label="Minimum price" placeholder="Min" /> to
            <input type="number" min="0" value={max} onChange={e => update({ max: e.target.value })} aria-label="Maximum price" placeholder="Max" />
          </div>}
          {selected && <nav className="subcategory-pills" aria-label="Browse subcategories">
            <button aria-pressed={!sub && !q && !min && !max} onClick={() => update({ sub: "", q: "", min: "", max: "" })}>All {selected.name}</button>
            {options.map(s => <button aria-pressed={sub === s.id} onClick={() => setSub(s.id)} key={s.id}>{s.name}</button>)}
          </nav>}
          <div className="results-bar">
            <strong role="status" aria-live="polite">{results.length} {results.length === 1 ? "product" : "products"}</strong>
            <span>Images are illustrative. Confirm details and pricing on WhatsApp.</span>
          </div>
        </section>
        {groups.length ? groups.map(s => (
          <section className="subcategory-section" key={s.id} aria-labelledby={`heading-${s.id}`}>
            <h2 id={`heading-${s.id}`}>
              {!category && <Link href={categoryPath(s.categoryId)}>{s.items[0].categoryName} <ChevronRight size={17} /></Link>}
              {s.name}<span>{s.items.length}</span>
            </h2>
            <div className="product-grid">{s.items.map(p => <ProductCard key={p.id} product={p} />)}</div>
          </section>
        )) : <div className="empty-results">
          <SearchX size={38} strokeWidth={1.3} />
          <h2>No products found</h2>
          <p>Try another search term or remove a filter to see more products.</p>
          <button className="btn btn-dark" onClick={reset}>Clear Filters</button>
        </div>}
      </div>
    </div>
  );
}
