"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type Category, categories, categoryPath } from "@/lib/catalog";
import { store } from "@/lib/store";
import { Flourish } from "./marks";
import { Ambience } from "./scene/ambience";
import { runFilm } from "./scene/film";

function Diya3DScene() {
  return (
    <div className="diya-scene" role="img" aria-label="A golden brass Akhand Diya with hand-carved lotus motifs, glowing among rose and marigold petals">
      <div className="studio-backdrop" />
      <div className="diya-texture">
        <picture>
          <source media="(max-width: 650px)" srcSet="/images/diya-small.webp" />
          {/* Native art direction keeps the same decoded texture available to WebGL. */}
          <img className="diya-plate" src="/images/diya.webp" fetchPriority="high" alt="" width="1536" height="1536" />
        </picture>
        <canvas className="diya-canvas" aria-hidden="true" />
      </div>
      <div className="aura-cutout"><div className="diya-aura" /></div>
      <div className="lamp-light" />
    </div>
  );
}

function HeroIntro() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-foreground">
        <Diya3DScene />
        <div className="hero-shade" />
        <canvas className="gold-dust" aria-hidden="true" />
        <div className="hero-copy">
          <div className="origin"><i aria-hidden="true" />{store.city}, {store.country}<i aria-hidden="true" /></div>
          <h1 id="hero-heading"><span>Radha</span>{" "}<span>Store</span></h1>
          <p>Tradition. Devotion. Timeless Elegance.</p>
          <a className="btn btn-gold hero-cta" href="#categories">Explore Collection <ArrowRight strokeWidth={1.55} /></a>
        </div>
      </div>
      <div className="hero-foot">
        <Ambience />
        <a className="scroll-cue" href="#categories"><span className="scroll-mouse" aria-hidden="true" />Scroll to discover</a>
      </div>
    </section>
  );
}

function CategoryTile({ category: c }: { category: Category }) {
  return (
    <Link className="category-tile" href={categoryPath(c.id)} aria-label={`Explore ${c.name} collection`}>
      <Image className="tile-art" src={c.image} alt={c.name} unoptimized width={760} height={760} />
      <div className="tile-info">
        <h3>{c.name}</h3>
        <p>{c.description}</p>
        <span>Explore Collection <ArrowRight strokeWidth={1.5} size={19} /></span>
      </div>
    </Link>
  );
}

function CategoryShowcase() {
  return <section className="category-track" id="categories" aria-labelledby="categories-title">
    <div className="category-panel">
      <div className="section-heading">
        <Flourish />
        <h2 id="categories-title">Our Categories</h2>
        <p>Discover thoughtfully selected products for your home, devotion and lifestyle.</p>
      </div>
      <div className="category-stage">
        {[0,1,2,3].map(i => <div className={`category-pair${i === 0 ? " current" : ""}`} key={i}>
          {categories.slice(i*2, i*2+2).map(c => <CategoryTile category={c} key={c.id} />)}
        </div>)}
      </div>
      <div className="stage-nav">
        <div className="stage-progress">
          <button className="icon-button" aria-label="Previous category pair" data-jump="prev"><ArrowLeft /></button>
          <span className="pair-number">01</span>
          <div className="stage-steps">{[0,1,2,3].map(n => <button key={n} data-jump={n} aria-label={`Show ${categories.slice(n*2,n*2+2).map(c => c.name).join(" and ")}`} />)}</div>
          <span>04</span>
          <button className="icon-button" aria-label="Next category pair" data-jump="next"><ArrowRight /></button>
        </div>
        <Link className="text-link" href="/shop">Shop all products <ArrowUpRight size={18} /></Link>
      </div>
    </div>
  </section>;
}

export function HomeExperience() {
  const film = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop = runFilm(film.current!, motion.matches);
    const start = () => { stop(); stop = runFilm(film.current!, motion.matches); };
    motion.addEventListener("change", start);
    return () => { motion.removeEventListener("change", start); stop(); };
  }, []);
  return (
    <div ref={film} className="film">
      <HeroIntro />
      <CategoryShowcase />
      <div className="intro-screen" aria-hidden="true">
        <div className="intro-tile"><div /></div>
        <p>Lighting the diya<span>…</span></p>
      </div>
    </div>
  );
}
