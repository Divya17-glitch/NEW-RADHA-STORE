"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, Box, Flame, Image as Photo, Pause, Play, RotateCcw, Scan, ZoomIn, ZoomOut } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { productView, type ProductView } from "@/lib/product-views";
import type { openStage } from "./scene/product-stage";

export function ProductMedia({ product }: { product: Product }) {
  const view = productView(product.id);
  const photo = useRef<HTMLImageElement>(null);
  const [inspect, setInspect] = useState(false);
  const [failed, setFailed] = useState(false);
  const unavailable = useCallback(() => { setFailed(true); setInspect(false); }, []);
  return <div className="detail-visual">
    <Image ref={photo} src={product.image} alt={`${product.name} — ${product.subcategoryName}`} width={440} height={440} unoptimized loading="eager" />
    {view && <>
      <button type="button" className="media-mode" disabled={failed} aria-pressed={inspect} title={view.title}
        onClick={() => setInspect(!inspect)}>
        {inspect ? <><Photo />Photo</> : failed ? "3D unavailable on this device" : <><Box />View in 3D</>}
      </button>
      {inspect && <Inspector view={view} photo={photo} unavailable={unavailable} />}
    </>}
  </div>;
}

function Inspector({ view, photo, unavailable }: {
  view: ProductView;
  photo: React.RefObject<HTMLImageElement | null>;
  unavailable: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<ReturnType<typeof openStage> | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [changed, setChanged] = useState(false);
  const { kind, title } = view;
  useEffect(() => {
    const target = canvas.current!, source = photo.current!;
    let closed = false;
    function fallback() { if (!closed) unavailable(); }
    target.addEventListener("webglcontextlost", fallback);
    Promise.all([import("./scene/product-stage"), source.decode()]).then(([{ openStage }]) => {
      if (closed) return;
      stage.current = openStage(target, source, kind, setPlaying);
      setReady(true);
    }).catch(fallback);
    return () => {
      closed = true;
      target.removeEventListener("webglcontextlost", fallback);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [kind, photo, unavailable]);

  function action() {
    stage.current?.interact(!changed);
    if (kind !== "bell") setChanged(!changed);
  }
  return <div className={`inspector${ready ? " ready" : ""}`}>
    <span className="inspect-note" role="status">{ready ? "Drag to rotate" : "Opening 3D…"}</span>
    <canvas ref={canvas} tabIndex={0} aria-label={`${title} in 3D. Drag or use arrow keys to turn, plus or minus to zoom, and Home to reset.`} />
    {ready && <div className="inspect-tools">
      <button className="inspect-action" type="button" onClick={action}>
        {kind === "bell" ? <><BellRing />Ring bell</> : kind === "lamp" ? <><Flame />{changed ? "Light diya" : "Extinguish"}</> : <><Scan />{changed ? "Side view" : "Top view"}</>}
      </button>
      <button type="button" aria-label={playing ? "Pause rotation" : "Start rotation"} onClick={() => stage.current?.spin(!playing)}>{playing ? <Pause /> : <Play />}</button>
      <button type="button" aria-label="Zoom out" onClick={() => stage.current?.zoom(1.18)}><ZoomOut /></button>
      <button type="button" aria-label="Zoom in" onClick={() => stage.current?.zoom(0.84)}><ZoomIn /></button>
      <button type="button" aria-label="Reset 3D view" onClick={() => { stage.current?.reset(); setChanged(false); }}><RotateCcw /></button>
    </div>}
  </div>;
}
