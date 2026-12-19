import Lenis from "lenis";
import { createDiya } from "./diya";
import { createParticles } from "./particles";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const range = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const smooth = (x: number) => x * x * (3 - 2 * x);
const out = (x: number) => 1 - (1-x)**3;

export function runFilm(root: HTMLElement, reduced: boolean) {
  const get = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const hero = get(".hero");
  const foreground = get(".hero-foreground");
  const loader = get(".intro-screen");
  const aperture = get(".intro-tile");
  const photo = get<HTMLImageElement>(".diya-plate");
  const lamp = get<HTMLCanvasElement>(".diya-canvas");
  const track = get(".category-track");
  const stagePairs = Array.from(root.querySelectorAll<HTMLElement>(".category-pair"));
  const sceneButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-jump]"));
  const compact = matchMedia("(max-width: 780px)").matches;
  let height = 1, width = 1, lastY = -1, current = -1, frame = 0, lastPaint = -100;
  let scene: ReturnType<typeof createDiya> = null;
  const particles = reduced ? null : createParticles(get<HTMLCanvasElement>(".gold-dust"), compact);
  let introDone = reduced || !!location.hash || scrollY > 1;
  try { introDone ||= sessionStorage.getItem("radha-intro") === "seen"; } catch { /* optional */ }
  let start = performance.now();
  let elapsed = introDone ? 2 : 0;
  let firstWheel = -Infinity;
  // Lenis 1.1.13 is bundled locally, including when the CDN is unavailable.
  const lenis = reduced ? null : new Lenis({
    lerp: 0.06, smoothWheel: true, syncTouch: true, syncTouchLerp: 0.06,
    virtualScroll(data) {
      // Settle the first wheel step at the initial 37.5% reveal. Leave touch
      // and subsequent input continuous so every stage can reverse smoothly.
      if (data.event.type === "wheel" && data.deltaY > 0 && window.scrollY < 1 && performance.now()-firstWheel > 750) {
        data.deltaY = Math.max(data.deltaY, height * 0.375);
        firstWheel = performance.now();
      }
      return true;
    },
  });

  function renderIntro(t: number) {
    if (t >= 1.65) {
      loader.hidden = true;
      hero.style.removeProperty("--title-in");
      hero.style.removeProperty("--note-in");
      hero.style.removeProperty("--detail-in");
      introDone = true;
      try { sessionStorage.setItem("radha-intro", "seen"); } catch { /* optional */ }
      return;
    }
    const expand = smooth(range(t, 0.592, 1.488));
    const tile = Math.min(148, width * 0.29, height * 0.18);
    aperture.style.width = `${tile+(width-tile+4)*expand}px`;
    aperture.style.height = `${tile*1.36+(height-tile*1.36+4)*expand}px`;
    aperture.style.borderRadius = `${(1-expand)*15}px`;
    loader.style.setProperty("--glow", String(1-range(t,0.592,1.15)));
    loader.style.setProperty("--caption", String(1-range(t,0.592,0.942)));
    hero.style.setProperty("--title-in", String(out(range(t,0.96,1.488))));
    hero.style.setProperty("--detail-in", String(out(range(t,1.168,1.488))));
    hero.style.setProperty("--note-in", String(out(range(t,1.232,1.6))));
  }

  function updateStage(s: number) {
    // The panel is sticky at 9svh. Before it pins, its natural document
    // position is H - s. Use precisely that trajectory for the foreground.
    const panelTop = Math.max(height - s, 0.09 * height);
    const g = clamp((s - 0.375 * height) / (0.535 * height));
    const lifted = 1 - panelTop / height;
    const fade = smooth(g);
    foreground.style.transform = reduced ? "" : `translate3d(0,${-height*(lifted*0.17+fade*0.1)}px,0)`;
    foreground.style.opacity = String(1 - fade);
    foreground.style.filter = !reduced && g > 0 && g < 1 ? `blur(${fade*11}px)` : "";
    hero.style.setProperty("--foot", String(1-clamp(lifted*7)));
    hero.inert = g > 0.8;

    // A pause at each full pair, then an outgoing and an incoming half.
    const phase = (s - height * 0.91) / height;
    const index = Math.max(0, Math.min(3, Math.floor(phase + 0.42)));
    if (index !== current) {
      current = index;
      stagePairs.forEach((pair, i) => {
        pair.inert = i !== index;
        pair.classList.toggle("current", i === index);
        pair.setAttribute("aria-hidden", String(i !== index));
      });
      sceneButtons.forEach(btn => {
        const target = btn.dataset.jump;
        if (target === "prev") btn.disabled = index === 0;
        else if (target === "next") btn.disabled = index === 3;
        else btn.setAttribute("aria-current", String(Number(target) === index));
      });
      get(".pair-number").textContent = `0${index+1}`;
    }
    const entering = index === 0 ? g : range(phase-index, -0.42, 0);
    const away = index === 3 ? 0 : range(phase-index, 0.33, 0.58);
    const straighten = reduced ? 1 : smooth(entering);
    const exit = reduced ? 0 : smooth(away);
    const pair = stagePairs[index];
    pair.style.setProperty("--tilt", `${(1-straighten)*12}deg`);
    pair.style.setProperty("--scale", String(0.72+0.28*straighten-0.06*exit));
    // Leave a glimpse of both incoming tiles at the first 37.5% stop. Even
    // between stages a resting scroll position should never be a blank panel.
    const imageIn = index === 0 ? 0.78+0.22*straighten : 0.36+0.64*clamp(entering*2.9);
    pair.style.setProperty("--lift", `${(1-straighten)*(index === 0 ? -7 : 10)-exit*11}%`);
    pair.style.setProperty("--shown", String(reduced ? 1 : (1-0.65*exit)*imageIn));
    pair.style.setProperty("--written", String(reduced ? 1 : (1-exit)*range(entering,0.12,0.76)));
  }
  function scrollToTop(y: number, immediate = false) {
    if (lenis) lenis.scrollTo(y, { duration: 1.05, immediate, force: true, easing: x => smooth(x) });
    else window.scrollTo({ top: y, behavior: "instant" });
  }
  function jump(e: Event) {
    const target = (e.currentTarget as HTMLElement).dataset.jump;
    const index = target === "prev" ? current - 1 : target === "next" ? current + 1 : Number(target);
    scrollToTop((index+0.935)*height);
  }
  function onAnchor(e: MouseEvent) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button || !(e.target instanceof Element)) return;
    const link = e.target.closest("a");
    if (!link || link.origin !== location.origin || link.pathname !== "/" || link.search || link.target === "_blank") return;
    const id = link.hash.slice(1);
    const anchor = id ? document.getElementById(id) : root;
    if (!anchor || id === "main-content") return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.href);
    const y = anchor === track ? 0.935*height : window.scrollY + anchor.getBoundingClientRect().top - parseFloat(getComputedStyle(anchor).scrollMarginTop || "0");
    scrollToTop(Math.max(0, y));
  }
  function measure() {
    height = hero.offsetHeight;
    width = hero.offsetWidth;
    lastY = -1;
    const rect = lamp.getBoundingClientRect();
    particles?.resize(width, height, rect);
    scene?.resize(rect.width);
    lenis?.resize();
    updateStage(window.scrollY);
  }
  function attach() {
    if (reduced || !photo.naturalWidth || scene) return;
    if (!introDone) particles?.sample(photo);
    try {
      scene = createDiya(lamp, photo, compact);
      scene?.resize(lamp.clientWidth);
    } catch { /* The HTML picture underneath is the lightweight fallback. */ }
  }
  function nativeScroll() { updateStage(window.scrollY); }
  function tick(now: number) {
    lenis?.raf(now);
    const s = window.scrollY;
    if (s !== lastY) { updateStage(s); lastY = s; }
    if (!introDone) {
      elapsed = s > 8 ? 2 : (now-start)/1000;
      renderIntro(elapsed);
    }
    // One clock drives the title, particle field, light, rotation and Lenis.
    // Stop painting the hidden scene, and cap mobile rendering at 24fps.
    if (elapsed > 0.56 && s < height*0.91 && now-lastPaint > (compact ? 40 : 28)) {
      const time = (now-start)*0.001;
      scene?.draw(time, range(elapsed, 0.76, 1.448));
      particles?.draw(time, range(elapsed, 0.592, 1.488));
      lastPaint = now;
    }
    frame = requestAnimationFrame(tick);
  }
  measure();
  renderIntro(elapsed);
  if (photo.complete) attach();
  photo.addEventListener("load", attach);
  window.addEventListener("resize", measure);
  sceneButtons.forEach(b => b.addEventListener("click", jump));
  document.addEventListener("click", onAnchor, true);
  start = performance.now();
  if (reduced) window.addEventListener("scroll", nativeScroll, { passive: true });
  else frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    sceneButtons.forEach(b => b.removeEventListener("click", jump));
    document.removeEventListener("click", onAnchor, true);
    photo.removeEventListener("load", attach);
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", nativeScroll);
    lenis?.destroy();
    scene?.dispose();
  };
}
