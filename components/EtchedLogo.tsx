"use client";

import { useEffect, useRef } from "react";
import { LOGO_HEIGHT, LOGO_PATH, LOGO_WIDTH } from "@/lib/logoPath";

/**
 * The "anton" lettering, etched into the page as if by acid.
 *
 * The edge is uneven: crisp in places, dissolved into sprayed grain in others,
 * with a barely visible warm or cool cast there, and strokes
 * eaten through here and there.
 *
 * It develops when scrolled into view: stains seep out of the thick parts of
 * the letters and settle into shape. After that the last frame simply stays,
 * nothing keeps running; a theme switch redraws it once. Plays again each time
 * the logo comes back on screen. Reduced motion: the settled frame at once.
 * No WebGL: a plain SVG.
 */

/** Canvas bleed around the logo for haze and grain, in logo widths. */
const PAD = 0.14;
const RATIO = LOGO_HEIGHT / LOGO_WIDTH;
const SPAN_X = 1 + PAD * 2;
const SPAN_Y = RATIO + PAD * 2;

const DURATION = 2.6; // s

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D near; // lettering, slightly blurred
uniform sampler2D far;  // lettering, widely blurred
uniform vec2 span;
uniform float pad;
uniform float progress; // 0 bare page, 1 settled
uniform vec3 ink;
uniform vec3 paper;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 p = uv * span - pad; // logo widths, origin at the logo's top left

  // The surface gives way unevenly, so the outline wobbles a little.
  vec2 warp = vec2(noise(p * 9.0 + 4.0), noise(p * 9.0 + 21.0)) - 0.5;
  vec2 at = uv + warp * 0.014 / span;
  float tight = texture2D(near, at).a;
  float wide = texture2D(far, at).a;

  // Where the edge is crisp (0) and where it dissolves (1).
  float melt = smoothstep(0.36, 0.72, noise(p * 4.2 + vec2(2.7, 8.1)));
  // Patches the acid has reached.
  float reach = smoothstep(0.0, 1.0, progress * 2.0 - noise(p * 5.0 + 40.0) * 0.7 - p.x * 0.3);

  float soft = mix(1.0, melt, reach);
  float body = mix(tight, mix(tight, wide, 0.55), soft);
  float eaten = smoothstep(0.60, 0.85, noise(p * 6.5 + vec2(13.0, 2.0))) * 0.13;
  float level = 0.46 + eaten + (1.0 - reach) * 0.62;
  float slope = mix(0.10, 0.40, soft);

  // The channels part a hair at the edge: a faint warm or cool cast.
  float tint = (noise(p * 3.1 + vec2(31.0, 5.0)) - 0.42) * 2.0;
  float part = tint * 0.035 * (0.35 + 0.65 * soft);
  vec3 levels = level + vec3(part, 0.0, -part);
  vec3 cover = smoothstep(levels - slope, levels + slope, vec3(body));

  // Strokes eaten thin: the ink fades but the shape still reads.
  float thin = smoothstep(0.56, 0.80, noise(p * 7.0 + vec2(3.4, 17.0)));
  cover *= 1.0 - 0.62 * thin * reach;

  // Haze around the dissolved parts.
  cover = max(cover, vec3(wide * wide * 0.55 * soft * reach));

  // Sprayed grain: partial coverage breaks up into dots.
  float grain = hash(gl_FragCoord.xy);
  vec3 dots = smoothstep(grain - 0.12, grain + 0.12, cover);
  cover = mix(cover, dots, 0.42) * step(0.004, cover.g + cover.r + cover.b);

  // Dust: pinholes in the ink, stray specks around it.
  cover *= 1.0 - 0.7 * step(0.993, hash(gl_FragCoord.xy + 71.0));
  cover = max(cover, vec3(step(0.992, hash(gl_FragCoord.xy + 7.0)) * smoothstep(0.01, 0.3, wide) * 0.7 * reach));

  // One alpha, three coverages: fill the difference with the page colour.
  float alpha = max(cover.r, max(cover.g, cover.b));
  gl_FragColor = vec4(ink * cover + paper * (alpha - cover), alpha); // premultiplied
}`;

type Draw = (progress: number) => void;

function createEtcher(canvas: HTMLCanvasElement): Draw | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const progressAt = uniform("progress");
  const inkAt = uniform("ink");
  const paperAt = uniform("paper");
  gl.uniform1i(uniform("near"), 0);
  gl.uniform1i(uniform("far"), 1);
  gl.uniform2f(uniform("span"), SPAN_X, SPAN_Y);
  gl.uniform1f(uniform("pad"), PAD);

  const art = document.createElement("canvas");
  art.width = 512;
  art.height = Math.round((art.width * SPAN_Y) / SPAN_X);
  const ctx = art.getContext("2d");
  if (!ctx) return null;
  const path = new Path2D(LOGO_PATH);
  const scale = art.width / SPAN_X;
  // Blur by averaging shifted copies: ctx.filter is missing in older Safari.
  const taps = 64;
  for (const [unit, blur] of [
    [0, 0.018],
    [1, 0.075],
  ]) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, art.width, art.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 1 / taps;
    for (let i = 0; i < taps; i++) {
      const r = blur * Math.pow((i + 0.5) / taps, 0.7);
      const x = (PAD + Math.cos(i * 2.4) * r) * scale;
      const y = (PAD + Math.sin(i * 2.4) * r) * scale;
      ctx.setTransform(scale / LOGO_WIDTH, 0, 0, scale / LOGO_WIDTH, x, y);
      ctx.fill(path, "evenodd");
    }
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
  }

  const setColour = (location: WebGLUniformLocation | null, token: string) => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    const channel = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
    gl.uniform3f(location, channel(1), channel(3), channel(5));
  };

  return (progress) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    setColour(inkAt, "--logo");
    setColour(paperAt, "--background");
    gl.uniform1f(progressAt, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function EtchedLogo({ label, className = "" }: { label: string; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const canvas = canvasRef.current;
    if (!root || !svg || !canvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let draw: Draw | null | undefined;
    let raf = 0;
    let progress = 0;
    let armed = true;

    const showPlain = () => {
      cancelAnimationFrame(raf);
      draw = null;
      svg.style.opacity = "";
      canvas.style.visibility = "hidden";
    };

    const play = () => {
      if (draw === undefined) draw = createEtcher(canvas);
      if (!draw) return showPlain();
      canvas.style.visibility = "visible";
      progress = reduceMotion.matches ? 1 : 0;
      let last = 0;
      const frame = (now: number) => {
        // A hidden tab pauses the etching rather than skipping it.
        progress = Math.min(1, progress + (last ? Math.min((now - last) / 1000, 0.05) / DURATION : 0));
        last = now;
        draw?.(progress);
        if (progress < 1) raf = requestAnimationFrame(frame);
      };
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    // The canvas takes over from here; the SVG stays for readers and fallback.
    svg.style.opacity = "0";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (draw === null) return;
        if (!entry.isIntersecting) {
          // Fully off screen: clear the surface for the next time.
          cancelAnimationFrame(raf);
          canvas.style.visibility = "hidden";
          armed = true;
        } else if (armed && entry.intersectionRatio >= 0.7) {
          armed = false;
          play();
        }
      },
      { threshold: [0, 0.7] },
    );
    observer.observe(root);

    const themeObserver = new MutationObserver(() => draw?.(progress));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    canvas.addEventListener("webglcontextlost", showPlain);

    return () => {
      cancelAnimationFrame(raf);
      svg.style.opacity = "";
      canvas.style.visibility = "hidden";
      observer.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", showPlain);
    };
  }, []);

  return (
    <div ref={rootRef} className={`pointer-events-none relative text-[color:var(--logo)] ${className}`}>
      <svg ref={svgRef} viewBox={`0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`} role="img" aria-label={label} className="block h-auto w-full">
        <path d={LOGO_PATH} fill="currentColor" fillRule="evenodd" />
      </svg>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="invisible absolute max-w-none"
        style={{
          left: `${-PAD * 100}%`,
          width: `${SPAN_X * 100}%`,
          top: `${(-PAD / RATIO) * 100}%`,
          height: `${(SPAN_Y / RATIO) * 100}%`,
        }}
      />
    </div>
  );
}
