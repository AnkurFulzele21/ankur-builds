"use client";

import { useEffect, useRef, useState } from "react";

export type CyberShaderMode =
  | "cosmos"
  | "prism"
  | "wavefield"
  | "vortex"
  | "hyperspace"
  | "orbital-globe";

interface CyberWebGLStageProps {
  mode: CyberShaderMode;
  accent?: string;
}

const MODE_MAP: Record<CyberShaderMode, number> = {
  cosmos: 0,
  prism: 1,
  wavefield: 2,
  vortex: 3,
  hyperspace: 4,
  "orbital-globe": 5,
};

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0.78, 0.85, 0.98];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

const VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uVel;
  uniform int uMode;
  uniform vec3 uAccent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Multi-layer deep-space starfield with subtle drift & twinkle
  vec3 starLayer(vec2 uv, float aspect, float scale, float speed, float t) {
    vec2 p = vec2(uv.x * aspect, uv.y) * scale + vec2(t * speed, t * speed * 0.35);
    vec2 cell = floor(p);
    vec2 f = fract(p) - 0.5;
    float rnd = hash(cell);
    if (rnd < 0.965) return vec3(0.0);

    vec2 jitter = vec2(hash(cell + 13.7), hash(cell + 29.3)) - 0.5;
    float d = length(f - jitter * 0.55);
    float size = mix(0.04, 0.14, fract(rnd * 37.0));
    float core = smoothstep(size, 0.0, d);
    float twinkle = 0.45 + 0.55 * sin(t * (1.5 + fract(rnd * 19.0) * 2.5) + rnd * 60.0);
    vec3 tint = mix(vec3(0.88, 0.94, 1.0), vec3(0.98, 0.86, 0.72), fract(rnd * 11.0));
    return tint * core * twinkle;
  }

  vec3 sceneColor(vec2 uv, float t) {
    float aspect = uRes.x / max(1.0, uRes.y);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    float distMouse = length(p - m);

    vec2 ripple = (p - m) * exp(-distMouse * 3.6) * 0.055;
    vec2 q = p - ripple;

    // Pure deep-space pitch black #040508
    vec3 base = vec3(0.015, 0.018, 0.03);

    // 3 parallax star layers
    base += starLayer(uv, aspect, 28.0, 0.012, t) * 0.9;
    base += starLayer(uv + 0.37, aspect, 48.0, 0.022, t) * 0.65;
    base += starLayer(uv + 0.71, aspect, 76.0, 0.034, t) * 0.42;

    // Subtle occasional shooting star glint
    float shootCycle = fract(t * 0.16);
    if (shootCycle < 0.25) {
      float sp = shootCycle / 0.25;
      vec2 sPos = vec2(-0.6 + sp * 1.35, 0.35 - sp * 0.45);
      vec2 dir = normalize(vec2(1.35, -0.45));
      float proj = dot(q - sPos, dir);
      float perp = length((q - sPos) - dir * proj);
      if (proj < 0.0 && proj > -0.22) {
        float trail = smoothstep(0.006, 0.0, perp) * (1.0 + proj / 0.22) * sin(sp * 3.14159);
        base += vec3(0.85, 0.93, 1.0) * trail * 0.7;
      }
    }

    if (uMode == 0) {
      // COSMOS: Dark obsidian void with subtle silver-violet & warm-amber mercury ribbons
      float n1 = fbm(q * 1.85 + vec2(t * 0.04, -t * 0.03));
      float n2 = fbm(q * 3.0 - vec2(t * 0.06, n1 * 1.25));
      float rim = smoothstep(0.54, 0.92, abs(n1 - n2) * 2.1);
      vec3 liquidDark = mix(vec3(0.03, 0.035, 0.06), uAccent * 0.38, n2);
      base += liquidDark * 0.42 + vec3(0.86, 0.92, 1.0) * rim * 0.26;
    } else if (uMode == 1) {
      // PRISM: Thin luminous rainbow refraction beam across dark space
      float band = exp(-abs(q.y + sin(q.x * 2.6 + t * 0.68) * 0.05) * 14.0);
      vec3 rainbow = 0.5 + 0.5 * cos(q.x * 3.2 - t * 0.6 + vec3(0.0, 2.1, 4.2));
      float haze = fbm(q * 2.4 + t * 0.08) * 0.16;
      base += rainbow * band * 0.78 + uAccent * haze * 0.5;
    } else if (uMode == 2) {
      // WAVEFIELD: Concentric liquid chrome ripples over obsidian black
      float r = length(q * vec2(0.85, 1.2));
      float wave = sin(r * 18.0 - t * 1.4 + fbm(q * 2.0) * 1.6);
      float ring = smoothstep(0.68, 0.98, wave) * exp(-r * 1.6);
      base += mix(uAccent, vec3(0.75, 0.85, 1.0), 0.5 + 0.5 * sin(r * 6.0)) * ring * 0.58;
    } else if (uMode == 3) {
      // VORTEX: Deep slow chrome-violet portal
      float ang = atan(q.y, q.x);
      float r = length(q);
      float spiral = sin(ang * 4.0 + r * 11.0 - t * 1.15);
      float glow = smoothstep(0.38, 0.96, spiral) * smoothstep(0.9, 0.16, r);
      base += mix(uAccent, vec3(0.66, 0.38, 0.95), 0.5 + 0.5 * cos(ang + t * 0.55)) * glow * 0.5;
    } else if (uMode == 4) {
      // HYPERSPACE: Smooth cosmic light streaks radiating outward
      float ang = atan(q.y, q.x);
      float r = length(q);
      float streakSeed = hash(vec2(floor(ang * 26.0), 1.0));
      float dash = fract(r * 1.45 - t * (0.62 + streakSeed * 0.5) + streakSeed);
      float beam = smoothstep(0.79, 0.99, dash) * smoothstep(0.08, 0.38, r);
      vec3 streakCol = mix(uAccent, vec3(0.95, 0.98, 1.0), streakSeed);
      base += streakCol * beam * 0.65;
    } else {
      // ORBITAL-GLOBE: Luminous wireframe cosmic planetoid
      vec2 center = vec2(0.0, -0.08);
      float r = length(q - center);
      if (r < 0.29) {
        vec2 sUv = (q - center) / 0.29;
        float z = sqrt(max(0.0, 1.0 - dot(sUv, sUv)));
        float lon = atan(sUv.x, z) + t * 0.28;
        float lat = asin(clamp(sUv.y, -1.0, 1.0));
        float grid = smoothstep(0.92, 0.99, abs(sin(lon * 8.0))) +
                     smoothstep(0.92, 0.99, abs(sin(lat * 8.0)));
        float fresnel = pow(1.0 - z, 2.5);
        base += uAccent * (grid * 0.3 + fresnel * 0.65);
      } else {
        float halo = exp(-(r - 0.29) * 9.0) * 0.38;
        base += uAccent * halo;
      }
    }

    // Gentle cursor stardust glow
    base += uAccent * exp(-distMouse * 5.2) * 0.14;
    return base;
  }

  void main() {
    float shift = 0.0014 + min(uVel, 0.65) * 0.0065;
    vec3 colR = sceneColor(vUv + vec2(shift, 0.0), uTime);
    vec3 colG = sceneColor(vUv, uTime);
    vec3 colB = sceneColor(vUv - vec2(shift, 0.0), uTime);
    vec3 finalCol = vec3(colR.r, colG.g, colB.b);

    float vig = smoothstep(0.98, 0.26, length(vUv - 0.5));
    finalCol *= mix(0.65, 1.0, vig);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export function CyberWebGLStage({ mode, accent = "#A78BFA" }: CyberWebGLStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<number>(MODE_MAP[mode] ?? 0);
  const accentRef = useRef<[number, number, number]>(hexToRgbNorm(accent));
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    modeRef.current = MODE_MAP[mode] ?? 0;
  }, [mode]);

  useEffect(() => {
    accentRef.current = hexToRgbNorm(accent);
  }, [accent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglUnsupported(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglUnsupported(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglUnsupported(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uVel = gl.getUniformLocation(program, "uVel");
    const uMode = gl.getUniformLocation(program, "uMode");
    const uAccent = gl.getUniformLocation(program, "uAccent");

    let mouseX = 0.5;
    let mouseY = 0.5;
    let targetX = 0.5;
    let targetY = 0.5;
    let velocity = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      const dx = nx - targetX;
      const dy = ny - targetY;
      velocity = Math.min(0.65, velocity + Math.hypot(dx, dy) * 3.0);
      targetX = nx;
      targetY = ny;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(300, Math.floor(rect.width * dpr));
      const h = Math.max(300, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const t0 = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const t = prefersReduced ? 0.5 : (now - t0) * 0.001;
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;
      velocity *= 0.9;

      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform1f(uVel, velocity);
      gl.uniform1i(uMode, modeRef.current);
      const [r, g, b] = accentRef.current;
      gl.uniform3f(uAccent, r, g, b);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (webglUnsupported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#040508]"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accent}28, #040508 70%)`,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
