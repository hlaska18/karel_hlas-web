"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { usePohybVypnuty } from "@/lib/pohyb";

/**
 * Fotka v „O mně“ jako dvoubarevná socha z částic (Karel 14. 12. 2026,
 * inspirace „Cymatic Particle Hero“ z 21st.dev – ta je jen obal placené služby,
 * tohle je vlastní kód).
 *
 * Z fotky se bere každý `KROK`-tý pixel: jeho jas určí barvu (mezi `stin`
 * a `svetlo`, duotón) a hloubku (světlá místa vystoupí dopředu jako reliéf).
 * Když fotka poprvé vjede na obrazovku, složí se z rozptýlených částic; pak se
 * pomalu natáčí a „dýchá“, kurzor částice rozfoukne.
 *  - Kreslí se jen, když je vidět (IntersectionObserver).
 *  - Při „omezit pohyb“ nebo bez WebGL zůstane obyčejná fotka.
 */

const KROK = 3;
/** Plátno je o 30 % větší než fotka, ať se částice mají kam rozletět. */
const OKRAJ = 1.3;

const BARVY = {
  svetly: { stin: "#073b32", svetlo: "#8fe0c4" },
  tmavy: { stin: "#0b2a24", svetlo: "#a6f0d6" },
};

const VRCHOLY = `
attribute vec3 aPoz;
attribute float aJas;
attribute vec4 aNah;
uniform float uCas;
uniform float uSlozeni;
uniform float uOtoc;
uniform float uPomer;
uniform float uBod;
uniform vec2 uMys;
uniform float uMysSila;
uniform vec3 uStin;
uniform vec3 uSvetlo;
varying vec3 vBarva;
varying float vAlfa;

void main() {
  vec3 p = aPoz;
  p.z += 0.015 * sin(uCas * 0.9 + p.y * 3.0 + p.x * 2.0);

  vec3 rozlet = (aNah.xyz * 2.0 - 1.0) * vec3(1.3, 1.6, 1.0);
  float k = clamp(uSlozeni * 1.5 - aNah.w * 0.5, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  p = mix(rozlet, p, k);

  float c = cos(uOtoc);
  float s = sin(uOtoc);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);

  float persp = 3.0 / (3.0 - p.z);
  vec2 obr = p.xy * persp;
  vec2 od = obr - uMys;
  obr += od / (length(od) + 0.001) * uMysSila * 0.12 * exp(-dot(od, od) * 40.0);

  gl_Position = vec4(obr.x / uPomer, obr.y, 0.0, 1.0);
  gl_PointSize = uBod * persp;
  vBarva = mix(uStin, uSvetlo, aJas);
  vAlfa = 0.2 + 0.8 * k;
}
`;

const OBRAZ = `
precision mediump float;
varying vec3 vBarva;
varying float vAlfa;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = dot(c, c);
  if (r > 0.25) discard;
  gl_FragColor = vec4(vBarva, vAlfa * smoothstep(0.25, 0.1, r));
}
`;

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type Castice = { poz: Float32Array; jas: Float32Array; nah: Float32Array; pocet: number };

/** Z fotky udělá částice: poloha, jas (0–1, lehce zesvětlený) a náhoda. */
function zFotky(img: HTMLImageElement, sirka: number, vyska: number): Castice | null {
  const w = Math.round(sirka / KROK);
  const h = Math.round(vyska / KROK);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const poz: number[] = [], jas: number[] = [], nah: number[] = [];
  const meritko = 1 / OKRAJ;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      const j = Math.pow(Math.min(1, Math.max(0, (l - 0.04) / 0.9)), 0.85);
      poz.push(((x - w / 2) / (h / 2)) * meritko, (-(y - h / 2) / (h / 2)) * meritko, (j - 0.5) * 0.1);
      jas.push(j);
      nah.push(Math.random(), Math.random(), Math.random(), Math.random());
    }
  }
  return { poz: new Float32Array(poz), jas: new Float32Array(jas), nah: new Float32Array(nah), pocet: jas.length };
}

function program(gl: WebGLRenderingContext): WebGLProgram | null {
  const sh = (typ: number, zdroj: string) => {
    const s = gl.createShader(typ);
    if (!s) return null;
    gl.shaderSource(s, zdroj);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = sh(gl.VERTEX_SHADER, VRCHOLY);
  const f = sh(gl.FRAGMENT_SHADER, OBRAZ);
  if (!v || !f) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

export function FotkaCastice({
  src,
  alt,
  sirka,
  vyska,
  sizes,
  className = "",
}: {
  src: string;
  alt: string;
  sirka: number;
  vyska: number;
  sizes: string;
  className?: string;
}) {
  const platno = useRef<HTMLCanvasElement>(null);
  const [bezi, setBezi] = useState(false);
  const { resolvedTheme } = useTheme();
  const barvy = useRef(BARVY.svetly);
  barvy.current = resolvedTheme === "dark" ? BARVY.tmavy : BARVY.svetly;
  const bezPohybu = usePohybVypnuty();

  useEffect(() => {
    if (bezPohybu) return;
    const c = platno.current;
    if (!c) return;
    const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    const prog = program(gl);
    if (!prog) return;

    let zruseno = false;
    let raf = 0;
    let uklid = () => {};
    const img = new window.Image();
    img.src = src;
    img.onload = () => {
      if (zruseno) return;
      const cast = zFotky(img, sirka, vyska);
      if (!cast) return;
      gl.useProgram(prog);
      const bufery: WebGLBuffer[] = [];
      const atribut = (jmeno: string, data: Float32Array, velikost: number) => {
        const b = gl.createBuffer();
        if (!b) return;
        bufery.push(b);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, jmeno);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, velikost, gl.FLOAT, false, 0, 0);
      };
      atribut("aPoz", cast.poz, 3);
      atribut("aJas", cast.jas, 1);
      atribut("aNah", cast.nah, 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      const uCas = u("uCas"), uSlozeni = u("uSlozeni"), uOtoc = u("uOtoc"), uPomer = u("uPomer");
      const uBod = u("uBod"), uMys = u("uMys"), uMysSila = u("uMysSila"), uStin = u("uStin"), uSvetlo = u("uSvetlo");

      let videt = false, slozeni = 0, cas = 0, minule = -1;
      // Kurzor se ukládá v souřadnicích okna a k plátnu se přepočítá v každém
      // snímku – po rolování by jinak foukal tam, kde plátno bylo předtím.
      let mx = 0, my = 0, sila = 0, kx = -1e4, ky = -1e4;
      const pohyb = (e: PointerEvent) => {
        kx = e.clientX;
        ky = e.clientY;
      };
      const pryc = () => {
        kx = ky = -1e4;
      };
      window.addEventListener("pointermove", pohyb, { passive: true });
      document.documentElement.addEventListener("pointerleave", pryc);

      const snimek = (ted: number) => {
        if (!videt) {
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(snimek);
        const dt = minule < 0 ? 0 : Math.min((ted - minule) / 1000, 0.1);
        minule = ted;
        cas += dt;
        slozeni = Math.min(1, slozeni + dt / 2.6);
        const r = c.getBoundingClientRect();
        const nad = kx >= r.left && kx <= r.right && ky >= r.top && ky <= r.bottom;
        const cilX = nad ? ((kx - r.left) / r.width * 2 - 1) * (r.width / r.height) : mx;
        const cilY = nad ? -((ky - r.top) / r.height * 2 - 1) : my;
        sila += ((nad ? 1 : 0) - sila) * (1 - Math.exp(-dt * 4));
        mx += (cilX - mx) * (1 - Math.exp(-dt * 10));
        my += (cilY - my) * (1 - Math.exp(-dt * 10));

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(c.clientWidth * dpr));
        const h = Math.max(1, Math.round(c.clientHeight * dpr));
        if (c.width !== w || c.height !== h) {
          c.width = w;
          c.height = h;
        }
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const b = barvy.current;
        gl.uniform3fv(uStin, rgb(b.stin));
        gl.uniform3fv(uSvetlo, rgb(b.svetlo));
        gl.uniform1f(uCas, cas);
        gl.uniform1f(uSlozeni, slozeni);
        gl.uniform1f(uOtoc, 0.16 * Math.sin(cas * 0.3));
        gl.uniform1f(uPomer, w / h);
        // Bod o kousek větší než rozestup, ať mezi body neprosvítá pozadí.
        gl.uniform1f(uBod, (c.clientHeight / (vyska / KROK)) * 1.15 * dpr);
        gl.uniform2f(uMys, mx, my);
        gl.uniform1f(uMysSila, sila);
        gl.drawArrays(gl.POINTS, 0, cast.pocet);
      };

      const io = new IntersectionObserver(([z]) => {
        videt = z.isIntersecting;
        if (videt && !raf) {
          minule = -1;
          raf = requestAnimationFrame(snimek);
        }
      });
      io.observe(c);
      setBezi(true);
      uklid = () => {
        io.disconnect();
        window.removeEventListener("pointermove", pohyb);
        document.documentElement.removeEventListener("pointerleave", pryc);
        bufery.forEach((x) => gl.deleteBuffer(x));
      };
    };

    return () => {
      zruseno = true;
      cancelAnimationFrame(raf);
      uklid();
      gl.deleteProgram(prog);
      setBezi(false); // po zastavení pohybu zase obyčejná fotka
    };
  }, [src, sirka, vyska, bezPohybu]);

  return (
    <div className="relative">
      <Image
        src={src}
        alt={alt}
        width={sirka}
        height={vyska}
        sizes={sizes}
        className={`${className} transition-opacity duration-300 ${bezi ? "opacity-0" : "opacity-100"}`}
      />
      <canvas
        ref={platno}
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          left: `${-((OKRAJ - 1) / 2) * 100}%`,
          top: `${-((OKRAJ - 1) / 2) * 100}%`,
          width: `${OKRAJ * 100}%`,
          height: `${OKRAJ * 100}%`,
        }}
      />
    </div>
  );
}
