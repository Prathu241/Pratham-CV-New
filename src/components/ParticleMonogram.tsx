"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; k: number };

export function ParticleMonogram() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current, panel = panelRef.current;
    if (!canvas || !panel) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let particles: Particle[] = [], mx = -999, my = -999, width = 1, height = 1, gap = 8, frame = 0;
    const init = () => {
      const dpr = devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width)); height = Math.max(1, Math.round(rect.height));
      canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mask = document.createElement("canvas"); mask.width = width; mask.height = height;
      const m = mask.getContext("2d"); if (!m) return;
      m.fillStyle = "#000"; m.font = `900 ${height * .78}px Arial Black, sans-serif`; m.textAlign = "center"; m.textBaseline = "middle"; m.fillText("PS", width / 2, height / 2 + height * .035);
      const pixels = m.getImageData(0, 0, width, height).data; gap = Math.max(6, Math.round(width / 64)); particles = [];
      for (let y = 0; y < height; y += gap) for (let x = 0; x < width; x += gap) if (pixels[((y | 0) * width + (x | 0)) * 4 + 3] > 120) particles.push({ x: Math.random() * width, y: Math.random() * height, hx: x, hy: y, vx: 0, vy: 0, k: Math.floor(Math.random() * 10) });
    };
    const move = (event: PointerEvent) => { const r = canvas.getBoundingClientRect(); mx = event.clientX - r.left; my = event.clientY - r.top; };
    const leave = () => { mx = my = -999; };
    const draw = () => {
      ctx.clearRect(0, 0, width, height); const rootStyles = getComputedStyle(document.documentElement), panelStyles = getComputedStyle(panel); const acid = panelStyles.getPropertyValue("--mono-primary") || rootStyles.getPropertyValue("--acid"), ink = rootStyles.getPropertyValue("--ink"), blue = panelStyles.getPropertyValue("--mono-secondary") || rootStyles.getPropertyValue("--blue"), size = gap * .68;
      for (const p of particles) { const dx = p.x - mx, dy = p.y - my, rr = dx * dx + dy * dy; if (rr < 9000) { const dist = Math.sqrt(rr) || 1, force = (95 - dist) * .085; p.vx += dx / dist * force; p.vy += dy / dist * force; } p.vx += (p.hx - p.x) * .055; p.vy += (p.hy - p.y) * .055; p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy; ctx.fillStyle = p.k < 1 ? ink : p.k < 3 ? blue : acid; ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size); }
      frame = requestAnimationFrame(draw);
    };
    init(); draw(); panel.addEventListener("pointermove", move); panel.addEventListener("pointerleave", leave); addEventListener("resize", init);
    return () => { cancelAnimationFrame(frame); panel.removeEventListener("pointermove", move); panel.removeEventListener("pointerleave", leave); removeEventListener("resize", init); };
  }, []);
  return <div className="monogram" ref={panelRef}><span className="mono-label">PS / Interactive monogram</span><canvas ref={canvasRef} aria-label="Interactive PS particle monogram"/><span className="mono-help">Move cursor to scatter</span></div>;
}
