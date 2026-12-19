"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { store } from "@/lib/store";

const photos = store.gallery;
const highlights = ["Handcrafted by master artisans", "Ethically sourced materials", "Blessed & energized products", "Pan-India delivery"];
const step = (index: number) => (index + photos.length) % photos.length;

export function StoreGallery() {
  const section = useRef<HTMLElement>(null);
  const touchStart = useRef(0);
  const [frame, setFrame] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const advance = (amount: number) => setFrame(n => step(n + amount));

  useEffect(() => {
    const gallery = section.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => setPaused(motion.matches);
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "250px" });
    observer.observe(gallery);
    return () => { observer.disconnect(); motion.removeEventListener("change", reduce); };
  }, []);

  useEffect(() => {
    if (!inView || paused || hover) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) advance(1);
    }, 4600);
    return () => window.clearInterval(interval);
  }, [inView, paused, hover]);

  return (
    <section className="store-gallery section-pad" id="gallery" aria-label="Store Gallery" ref={section}>
      <div className="wrap gallery-inner">
        <div className="gallery-copy">
          <p className="eyebrow">Store Gallery</p>
          <h2>Explore Our Store</h2>
          <p>A glimpse of our handcrafted collection and happy customers — every piece tells a story of devotion and artistry.</p>
          <ul>{highlights.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <div className="gallery-controls">
          <button aria-label="Previous photographs" className="icon-button" onClick={() => advance(-1)}><ArrowLeft /></button>
          <span>{String(frame + 1).padStart(2, "0")} <i /> {String(photos.length).padStart(2, "0")}</span>
          <button aria-label="Next photographs" className="icon-button" onClick={() => advance(1)}><ArrowRight /></button>
          <button className="icon-button" aria-label={paused ? "Play gallery" : "Pause gallery"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
        </div>
        <div className={`collage${hover || paused || !inView ? " still" : ""}`}
          onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }} onPointerLeave={() => setHover(false)}
          onTouchStart={e => { touchStart.current = e.touches[0].clientX; }}
          onTouchEnd={e => { const delta = e.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 42) advance(delta < 0 ? 1 : -1); }}>
          {[0, 1, 2, 3].map(slot => {
            const index = step(frame + slot);
            // Keep both neighbours mounted and decoded before cross-fading.
            return <div className="gallery-window" key={slot}>
              {photos.map((photo, i) => {
                if (i !== index && (!inView || (i !== step(index + 1) && i !== step(index - 1)))) return null;
                return <Image key={photo.src} className={index === i ? "active" : ""} src={photo.src} alt={photo.alt}
                  aria-hidden={index !== i} width={600} height={800} unoptimized loading={inView ? "eager" : "lazy"} />;
              })}
            </div>;
          })}
        </div>
      </div>
    </section>
  );
}
