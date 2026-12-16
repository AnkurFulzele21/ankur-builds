"use client";

import { useEffect, useRef } from "react";

export type BackdropMode = "waves" | "ribbons" | "swirl" | "warp" | "aura" | "globe";

interface WrappedBackdropProps {
  mode: BackdropMode;
  accent?: string;
}

function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function WrappedBackdrop({ mode, accent = "#D2F865" }: WrappedBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(400, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const streakParticles = Array.from({ length: 42 }, (_, i) => ({
      angle: seededRandom(i + 1) * Math.PI * 2,
      speed: 0.5 + seededRandom(i + 101) * 1.3,
      phase: seededRandom(i + 201),
      color: [accent, "#3BF6FF", "#7B61FF", "#FF4D6D", "#D2F865"][i % 5],
      width: 2 + seededRandom(i + 301) * 4,
    }));

    const globeDots = Array.from({ length: 80 }, (_, i) => ({
      lat: (seededRandom(i + 17) - 0.5) * Math.PI * 0.85,
      lon: seededRandom(i + 97) * Math.PI * 2,
      size: 4 + seededRandom(i + 197) * 18,
      color: ["#3BF6FF", "#D2F865", "#FF4D6D", "#A855F7"][i % 4],
    }));

    const startTime = performance.now();

    const draw = (now: number) => {
      const t = prefersReduced ? 0.4 : (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Base charcoal-obsidian background (#111114)
      ctx.fillStyle = "#111114";
      ctx.fillRect(0, 0, width, height);

      const palette = [accent, "#3BF6FF", "#7B61FF", "#FF4D6D", "#D2F865"];

      if (mode === "waves") {
        // Top & bottom concentric chromatic sound-wave arcs (classic Spotify 2026 Wrapped look)
        const drawWaveCluster = (cy: number, dir: number) => {
          for (let i = 0; i < 6; i++) {
            const pulse = Math.sin(t * 2.1 - i * 0.65) * 12;
            const radius = 56 + i * 38 + pulse;
            const grad = ctx.createLinearGradient(0, cy - radius, width, cy + radius);
            grad.addColorStop(0, palette[i % palette.length]);
            grad.addColorStop(0.5, palette[(i + 1) % palette.length]);
            grad.addColorStop(1, palette[(i + 2) % palette.length]);

            ctx.save();
            ctx.beginPath();
            ctx.ellipse(
              width * 0.5,
              cy,
              radius * 1.35,
              radius * 0.58,
              0,
              dir > 0 ? 0 : Math.PI,
              dir > 0 ? Math.PI : Math.PI * 2
            );
            ctx.strokeStyle = grad;
            ctx.globalAlpha = 0.55 - i * 0.065;
            ctx.lineWidth = 20;
            ctx.filter = "blur(8px)";
            ctx.stroke();

            ctx.globalAlpha = 0.72 - i * 0.08;
            ctx.lineWidth = 8;
            ctx.filter = "blur(2px)";
            ctx.stroke();
            ctx.restore();
          }
        };

        drawWaveCluster(height * 0.04, 1);
        drawWaveCluster(height * 0.96, -1);
      } else if (mode === "ribbons") {
        // Sweeping diagonal iridescent plasma bands across corners
        for (let i = 0; i < 5; i++) {
          const offset = Math.sin(t * 1.1 + i * 1.2) * 34;
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, palette[i % palette.length]);
          grad.addColorStop(0.5, palette[(i + 2) % palette.length]);
          grad.addColorStop(1, palette[(i + 3) % palette.length]);

          ctx.save();
          ctx.beginPath();
          const yStart = height * (0.12 + i * 0.18) + offset;
          ctx.moveTo(-60, yStart - 80);
          ctx.bezierCurveTo(
            width * 0.35,
            yStart + 90,
            width * 0.65,
            yStart - 120,
            width + 60,
            yStart + 40
          );
          ctx.strokeStyle = grad;
          ctx.lineWidth = 42 - i * 4;
          ctx.globalAlpha = 0.24;
          ctx.filter = "blur(18px)";
          ctx.stroke();

          ctx.lineWidth = 10;
          ctx.globalAlpha = 0.55;
          ctx.filter = "blur(3px)";
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "swirl") {
        // Chromatic oval vortex rings
        const cx = width * 0.5;
        const cy = height * 0.5;
        for (let i = 0; i < 6; i++) {
          const rot = t * (0.35 + i * 0.07) * (i % 2 === 0 ? 1 : -1);
          const rx = Math.min(width, height) * (0.38 + i * 0.09);
          const ry = rx * 0.72;
          const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
          grad.addColorStop(0, accent);
          grad.addColorStop(0.45, "#3BF6FF");
          grad.addColorStop(0.8, "#FF4D6D");
          grad.addColorStop(1, "#7B61FF");

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 22;
          ctx.globalAlpha = 0.26 - i * 0.03;
          ctx.filter = "blur(12px)";
          ctx.stroke();

          ctx.lineWidth = 7;
          ctx.globalAlpha = 0.62 - i * 0.07;
          ctx.filter = "blur(2px)";
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "warp") {
        // Hyper-speed Time Machine tunnel streaks
        const cx = width * 0.5;
        const cy = height * 0.5;
        const maxR = Math.hypot(width, height) * 0.65;

        const centerGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.65);
        centerGlow.addColorStop(0, "rgba(123, 97, 255, 0.28)");
        centerGlow.addColorStop(0.5, "rgba(59, 246, 255, 0.08)");
        centerGlow.addColorStop(1, "rgba(17, 17, 20, 0)");
        ctx.fillStyle = centerGlow;
        ctx.fillRect(0, 0, width, height);

        for (const p of streakParticles) {
          const progress = (p.phase + t * p.speed * 0.55) % 1;
          const innerR = Math.pow(progress, 2.1) * maxR * 0.65 + 32;
          const outerR = innerR + 36 + progress * 110;

          const x1 = cx + Math.cos(p.angle) * innerR;
          const y1 = cy + Math.sin(p.angle) * innerR;
          const x2 = cx + Math.cos(p.angle) * outerR;
          const y2 = cy + Math.sin(p.angle) * outerR;

          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.5, p.color);
          grad.addColorStop(1, "#FFFFFF");

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.width * (0.6 + progress);
          ctx.lineCap = "round";
          ctx.globalAlpha = 0.85 * Math.sin(progress * Math.PI);
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "aura") {
        // Soft luminous radial plasma glow for Trading Cards & Final Carousel
        const gx = width * 0.5 + Math.sin(t * 0.7) * 40;
        const gy = height * 0.45 + Math.cos(t * 0.6) * 30;
        const auraGrad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(width, height) * 0.72);
        auraGrad.addColorStop(0, `${accent}55`);
        auraGrad.addColorStop(0.38, "rgba(123, 97, 255, 0.28)");
        auraGrad.addColorStop(0.7, "rgba(59, 246, 255, 0.12)");
        auraGrad.addColorStop(1, "rgba(17, 17, 20, 0)");
        ctx.fillStyle = auraGrad;
        ctx.fillRect(0, 0, width, height);
      } else if (mode === "globe") {
        // Rotating thermal heatmap globe sphere (AI Twin beat)
        const cx = width * 0.5;
        const cy = height * 0.62;
        const r = Math.min(width, height) * 0.34;

        // Outer lime/cyan ring halo
        const halo = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.45);
        halo.addColorStop(0, "rgba(210, 248, 101, 0.35)");
        halo.addColorStop(0.5, "rgba(59, 246, 255, 0.14)");
        halo.addColorStop(1, "rgba(17, 17, 20, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Dark sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = "#0B1018";
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Rotating thermal heatmap blobs
        for (const dot of globeDots) {
          const rotLon = dot.lon + t * 0.45;
          const z = Math.cos(dot.lat) * Math.cos(rotLon);
          if (z < -0.15) continue;
          const x = cx + r * Math.cos(dot.lat) * Math.sin(rotLon);
          const y = cy + r * Math.sin(dot.lat);
          const alpha = Math.max(0, (z + 0.15) / 1.15) * 0.65;

          const bGrad = ctx.createRadialGradient(x, y, 0, x, y, dot.size * 1.6);
          bGrad.addColorStop(0, dot.color);
          bGrad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = bGrad;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, dot.size * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Crisp rim highlight
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(210, 248, 101, 0.5)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [mode, accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
