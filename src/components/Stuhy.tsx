"use client";

import { useEffect, useRef } from "react";

/**
 * Stuhy – zářící stuhy světla na pozadí (vlastní kód webu, 14. 12. 2026).
 *
 * Jedno plátno WebGL: šest stuh, každá je křivka složená ze dvou sinusovek,
 * kolem ní měkká záře (Gaussova křivka podle vzdálenosti). Barva se přelévá
 * mezi `barva1` a `barva2`. U kurzoru se stuhy odtlačí stranou.
 *
 * Šetrné ke školním počítačům:
 *  - kreslí se v poloviční velikosti (rozmazání v CSS rozdíl schová),
 *  - nejvýš ~30 snímků za sekundu,
 *  - při `rychlost` 0 a vypnuté myši se nakreslí jen jednou,
 *  - na skryté kartě prohlížeč `requestAnimationFrame` sám zastaví.
 * Bez WebGL zůstane jen barva pozadí.
 */

type Props = {
  /** Barva pozadí (#rrggbb). Světlá = stuhy jako barva na papíře, tmavá = jako světlo. */
  pozadi: string;
  barva1: string;
  barva2: string;
  /** 0 = stojí, 50 = běžná rychlost, 100 = dvojnásobná. */
  rychlost?: number;
  /** Jak moc kurzor stuhy odtlačí: 0 = vůbec, 1 = plně. */
  mys?: number;
};

const VRCHOLY = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const OBRAZ = `
precision mediump float;
uniform vec2 uVel;
uniform float uCas;
uniform vec3 uB1;
uniform vec3 uB2;
uniform vec3 uPoz;
uniform float uPapir;
uniform vec2 uMys;
uniform float uMysSila;

const float SKLON = -0.42;

vec2 natoc(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

void main() {
  vec2 p = natoc((gl_FragCoord.xy - 0.5 * uVel) / uVel.y, SKLON);
  vec2 m = natoc(uMys, SKLON);

  // Kurzor stuhy odtlačí: posun od kurzoru, slábne se vzdáleností.
  vec2 od = p - m;
  float vliv = uMysSila * exp(-dot(od, od) * 7.0);
  p += od * vliv * 0.9;

  vec3 svetlo = vec3(0.0);
  float hustota = 0.0;
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float y = 0.34 * sin(p.x * (0.9 + n * 0.12) + uCas * 0.55 + n * 1.9)
            + 0.13 * sin(p.x * 2.3 - uCas * 0.38 + n * 0.7)
            + 0.05 * sin(p.x * 4.1 + uCas * 0.9 + n * 3.1)
            + (n - 2.5) * 0.06;
    float sirka = 0.04 + 0.07 * (0.5 + 0.5 * sin(p.x * 0.9 + uCas * 0.21 + n * 2.3));
    float d = (p.y - y) / sirka;
    // Jasné jádro a kolem něj široká svatozář.
    float zare = (exp(-d * d) + 0.22 * exp(-d * d * 0.08)) * (0.55 + 0.45 * sin(n * 0.8 + uCas * 0.17));
    float ton = 0.5 + 0.5 * sin(p.x * 1.4 + n * 1.3 + uCas * 0.25);
    svetlo += zare * mix(uB1, uB2, ton);
    hustota += zare;
  }

  // Tmavé pozadí: stuhy přičítáme jako světlo. Světlé: vrstvíme barvu jako na papír.
  vec3 tma = uPoz + svetlo * 0.7 * (1.0 - uPoz);
  vec3 odstin = svetlo / max(hustota, 0.001);
  vec3 papir = mix(uPoz, odstin, clamp(hustota * 0.42, 0.0, 0.7));
  gl_FragColor = vec4(mix(tma, papir, uPapir), 1.0);
}
`;

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h.slice(0, 6), 16);
  if (!Number.isFinite(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function sestav(gl: WebGLRenderingContext): WebGLProgram | null {
  const shader = (typ: number, zdroj: string) => {
    const s = gl.createShader(typ);
    if (!s) return null;
    gl.shaderSource(s, zdroj);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };
  const v = shader(gl.VERTEX_SHADER, VRCHOLY);
  const f = shader(gl.FRAGMENT_SHADER, OBRAZ);
  if (!v || !f) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  gl.deleteShader(v);
  gl.deleteShader(f);
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
}

export function Stuhy({ pozadi, barva1, barva2, rychlost = 50, mys = 1 }: Props) {
  const platno = useRef<HTMLCanvasElement>(null);
  const nastaveni = useRef({ pozadi, barva1, barva2, rychlost, mys });
  const prekreslit = useRef(true);
  nastaveni.current = { pozadi, barva1, barva2, rychlost, mys };

  useEffect(() => {
    prekreslit.current = true;
  }, [pozadi, barva1, barva2, rychlost, mys]);

  useEffect(() => {
    const c = platno.current;
    if (!c) return;
    const gl = c.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return;
    const prog = sestav(gl);
    if (!prog) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uVel = u("uVel"), uCas = u("uCas"), uB1 = u("uB1"), uB2 = u("uB2");
    const uPoz = u("uPoz"), uPapir = u("uPapir"), uMys = u("uMys"), uMysSila = u("uMysSila");

    // Kurzor v souřadnicích okna; sila plynule naběhne a odezní.
    let mx = 0, my = 0, cilX = 0, cilY = 0, nad = false, sila = 0;
    const pohyb = (e: PointerEvent) => {
      cilX = e.clientX;
      cilY = e.clientY;
      if (!nad) {
        mx = cilX;
        my = cilY;
      }
      nad = true;
    };
    const ven = (e: PointerEvent) => {
      if (!e.relatedTarget) nad = false;
    };
    window.addEventListener("pointermove", pohyb, { passive: true });
    document.addEventListener("pointerout", ven);

    let raf = 0, minule = -1, cas = 7.3, odKresleni = 1;
    const snimek = (ted: number) => {
      raf = requestAnimationFrame(snimek);
      const dt = minule < 0 ? 0 : Math.min((ted - minule) / 1000, 0.1);
      minule = ted;
      const n = nastaveni.current;
      cas += dt * (n.rychlost / 50) * 0.6;

      const cilSila = nad ? n.mys : 0;
      sila += (cilSila - sila) * (1 - Math.exp(-dt * 3));
      mx += (cilX - mx) * (1 - Math.exp(-dt * 6));
      my += (cilY - my) * (1 - Math.exp(-dt * 6));

      // Šetření: nejvýš ~30 snímků za sekundu, a když se nic nehýbe, nekreslit.
      odKresleni += dt;
      const stoji = n.rychlost === 0 && sila < 0.001;
      if (stoji && !prekreslit.current) return;
      if (!prekreslit.current && odKresleni < 1 / 31) return;
      odKresleni = 0;

      const sirka = Math.max(1, Math.round(c.clientWidth / 2));
      const vyska = Math.max(1, Math.round(c.clientHeight / 2));
      if (c.width !== sirka || c.height !== vyska) {
        c.width = sirka;
        c.height = vyska;
      }
      const ctverec = c.clientHeight || 1;
      const rect = c.getBoundingClientRect();
      const [p1, p2, p3] = rgb(n.pozadi);
      const jas = 0.2126 * p1 + 0.7152 * p2 + 0.0722 * p3;

      gl.viewport(0, 0, sirka, vyska);
      gl.uniform2f(uVel, sirka, vyska);
      gl.uniform1f(uCas, cas);
      gl.uniform3fv(uB1, rgb(n.barva1));
      gl.uniform3fv(uB2, rgb(n.barva2));
      gl.uniform3f(uPoz, p1, p2, p3);
      gl.uniform1f(uPapir, Math.min(1, Math.max(0, (jas - 0.35) / 0.3)));
      gl.uniform2f(uMys, (mx - rect.left - rect.width / 2) / ctverec, (rect.top + rect.height / 2 - my) / ctverec);
      gl.uniform1f(uMysSila, sila);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      prekreslit.current = false;
    };
    const zmenaVelikosti = () => {
      prekreslit.current = true;
    };
    window.addEventListener("resize", zmenaVelikosti);
    raf = requestAnimationFrame(snimek);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", pohyb);
      document.removeEventListener("pointerout", ven);
      window.removeEventListener("resize", zmenaVelikosti);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, background: pozadi }}>
      <canvas ref={platno} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
