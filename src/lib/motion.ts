/**
 * Small motion helpers. Every one is safe to call with reduced motion on:
 * the end state is reached at once and nothing moves.
 * Only transform, opacity, filter and clip-path animate, so phones stay smooth.
 */
export const calm = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const OUT = "cubic-bezier(.16,1,.3,1)";

/** A full-window canvas that never takes taps, and is removed when the drawing says it is done. */
function overlay(draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number) => boolean): () => void {
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * d; cv.height = h * d;
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
  document.body.append(cv);
  const c = cv.getContext("2d");
  let frame = 0, start = 0;
  const stop = () => { cancelAnimationFrame(frame); cv.remove(); };
  if (!c) { stop(); return stop; }
  c.scale(d, d);
  const step = (now: number) => {
    start ||= now;
    c.clearRect(0, 0, w, h);
    if (draw(c, w, h, now - start)) frame = requestAnimationFrame(step); else stop();
  };
  frame = requestAnimationFrame(step);
  return stop;
}

/** Input clear: the letters come apart, then the box is empty. The value clears at once. */
export function dissolve(input: HTMLInputElement): void {
  const text = input.value;
  if (!text || calm()) return;
  const r = input.getBoundingClientRect(), cs = getComputedStyle(input), g = document.createElement("div");
  g.setAttribute("aria-hidden", "true");
  g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;padding:0 ${cs.paddingRight} 0 ${cs.paddingLeft};display:flex;align-items:center;overflow:hidden;pointer-events:none;white-space:pre;font:${cs.font};letter-spacing:${cs.letterSpacing};color:${cs.color};z-index:2147483000`;
  [...text.slice(0, 40)].forEach((ch, i) => {
    const s = document.createElement("fx-c"); s.textContent = ch; s.style.display = "inline-block"; g.append(s);
    s.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: `translate(${(i % 3) * 3 + 2}px,${i % 2 ? 7 : -7}px)`, filter: "blur(4px)" }],
      { duration: 200, delay: i * 9, easing: "ease-out", fill: "both" });
  });
  document.body.append(g);
  setTimeout(() => g.remove(), 260 + Math.min(text.length, 40) * 9);
}

/** Confetti: once, for something finished. */
export function confetti(x: number, y: number, colors: string[]): void {
  if (calm()) return;
  const bits = Array.from({ length: 56 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 260 + Math.random() * 420;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, s: 5 + Math.random() * 5, k: colors[i % colors.length] };
  });
  overlay((c, _w, h, ms) => {
    const t = ms / 1000;
    for (const b of bits) {
      const drag = (1 - Math.exp(-2.2 * t)) / 2.2;
      const px = b.x + b.vx * drag, py = b.y + b.vy * drag + 420 * t * t;
      if (py > h + 20) continue;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, (1.5 - t) * 2)); c.translate(px, py); c.rotate(b.r + t * 6);
      c.scale(1, Math.cos(t * 9 + b.r)); c.fillStyle = b.k; c.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); c.restore();
    }
    return ms < 1500;
  });
}

/** 3D tilt that follows a finger or a mouse, and settles when it leaves. Returns a cleanup. */
export function tilt(el: HTMLElement, max = 7): () => void {
  let frame = 0;
  const move = (e: PointerEvent) => {
    if (calm()) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = "transform 100ms linear";
      el.style.transform = `perspective(800px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    });
  };
  const rest = () => { cancelAnimationFrame(frame); el.style.transition = `transform 300ms ${OUT}`; el.style.transform = ""; };
  el.addEventListener("pointermove", move); el.addEventListener("pointerleave", rest); el.addEventListener("pointercancel", rest); el.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") rest(); });
  return () => { rest(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); el.removeEventListener("pointercancel", rest); };
}
