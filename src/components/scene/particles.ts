const clamp = (n: number) => Math.min(1, Math.max(n, 0));
const rnd = Math.random;
type Point = { x: number; y: number; size: number; speed: number; phase: number };

function sampleLamp(img: HTMLImageElement, count: number) {
  const lookup = document.createElement("canvas");
  lookup.width = lookup.height = 256;
  const ctx = lookup.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 256, 256);
  const pixels = ctx.getImageData(0, 0, 256, 256).data;
  const points: Point[] = [];
  for (let i = 0; i < count * 12 && points.length < count; i++) {
    const x = 0.2 + 0.6 * rnd(), y = 0.145 + 0.615 * rnd();
    const idx = (Math.floor(x*256) + 256*Math.floor(y*256))*4;
    if (pixels[idx] < 88 || pixels[idx+1] < 46 || (y > 0.53 && Math.abs(x - 0.5) > 0.23)) continue;
    points.push({ x, y, size: rnd()*1.9 + 0.6, phase: rnd()*Math.PI*2, speed: 0.06 + rnd()*0.59 });
  }
  return points;
}

export function createParticles(canvas: HTMLCanvasElement, compact: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const spark = document.createElement("canvas");
  spark.width = spark.height = 40;
  const brush = spark.getContext("2d")!;
  const gradient = brush.createRadialGradient(20,20,0,20,20,20);
  gradient.addColorStop(0, "#fff6cd");
  gradient.addColorStop(0.15, "#ffda81");
  gradient.addColorStop(0.26, "#ffb22daa");
  gradient.addColorStop(0.5, "#ff9d282e");
  gradient.addColorStop(1, "#ffa11e00");
  brush.fillStyle = gradient;
  brush.fillRect(0,0,40,40);
  const dust: Point[] = Array.from({ length: compact ? 68 : 155 }, (_, i) => ({
    x: i < 46 ? rnd() : (0.38 + rnd()*0.62), y: rnd(),
    size: 0.45 + rnd()**3*1.7, phase: rnd()*6.28, speed: 0.007 + rnd()*0.023,
  }));
  let width = 1, height = 1, left = 0, top = 0, size = 1;
  let forming: Point[] = [];
  return {
    sample(img: HTMLImageElement) { forming = sampleLamp(img, compact ? 2400 : 5200); },
    resize(w: number, h: number, rect: DOMRect) {
      width = w; height = h;
      left = rect.x; top = rect.y; size = rect.width;
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = w*dpr; canvas.height = h*dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
    },
    draw(t: number, progress: number) {
      ctx.clearRect(0,0,width,height);
      for (const p of dust) {
        const x = p.x*width + Math.sin(t*0.25 + p.phase)*16;
        const y = ((p.y - t*p.speed + 1000) % 1) * height;
        const fade = clamp((y/height - 0.1) * 8) * clamp((1 - y/height)*6);
        ctx.globalAlpha = (0.46 + 0.3*Math.sin(p.phase+t*1.25)) * fade * (p.x < 0.4 ? 0.6 : 1);
        const r = p.size*3.5;
        ctx.drawImage(spark,x-r,y-r,r*2,r*2);
      }
      if (progress >= 1) { if (forming.length) forming = []; return; }
      for (const p of forming) {
        const u = clamp(progress*1.4 - 0.35*p.speed);
        const distance = (1-u)**2 * p.speed;
        const angle = p.phase + u*1.65;
        const x = left + (p.x + Math.cos(angle)*distance)*size;
        const y = top + (p.y + Math.sin(angle)*distance)*size;
        const r = p.size * (2.45 - u);
        ctx.globalAlpha = clamp(progress*6) * clamp((1-progress)*4) * (0.35 + 0.5*p.speed);
        ctx.drawImage(spark,x-r,y-r,r*2,r*2);
      }
    },
  };
}
