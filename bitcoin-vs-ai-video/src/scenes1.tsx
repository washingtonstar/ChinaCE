import React from "react";
import { Arrow, Bg, C, Check, Chip, Coin, Cross, Key, Lock, MONO, Pill, T, Vignette, lin, pop, ramp, rng, wf } from "./kit";

export type P = { f: number; dur: number };

/* ---------- 0: the hook ---------- */
export const S0: React.FC<P> = ({ f }) => {
  const e1 = ramp(f, 0, 34);
  const x1 = -260 + (610 + 260) * e1, x2 = 2180 - (2180 - 1310) * e1;
  const spin = (1 - ramp(f, 18, 52)) * f * 0.3;
  const bob = Math.sin(f * 0.09) * 10;
  const fb = wf(0, "break");
  const burst = lin(f, fb, fb + 18);
  const r = rng(Math.floor(f / 2) + 5);
  const bolt = f > 36 && f < fb + 6;
  const pts: string[] = [];
  if (bolt) for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(`${x2 - 170 + (x1 + 170 - (x2 - 170)) * t},${540 + (r() - 0.5) * 90 * Math.sin(Math.PI * t)}`); }
  const vs = pop(f, 30);
  return (
    <>
      <Bg f={f} seed={1} a={C.navy} b={C.navy2} blobs={[[600, 540, 560, "O", 0.4], [1320, 540, 560, "C", 0.4], [960, 150, 700, "V", 0.45]]} />
      {bolt && <polyline points={pts.join(" ")} fill="none" stroke={C.cyan} strokeWidth={18} opacity={0.35} filter="url(#b6)" />}
      {bolt && <polyline points={pts.join(" ")} fill="none" stroke={C.cream} strokeWidth={5} strokeLinejoin="round" />}
      <Coin x={x1} y={540 + bob} r={150} spin={spin} />
      <Chip x={x2} y={540 - bob} s={1.25} t={f} />
      <g transform={`translate(960 540) scale(${vs})`}>
        <circle r={110} fill="url(#glowV)" opacity={0.8} />
        <T x={0} y={44} s={128} w={800} c={C.cream}>VS</T>
      </g>
      {burst > 0 && burst < 1 && Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2, r0 = 90 + burst * 160, r1 = r0 + 70 * (1 - burst);
        return <line key={i} x1={960 + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0} x2={960 + Math.cos(a) * r1} y2={540 + Math.sin(a) * r1} stroke={i % 2 ? C.orange : C.cyan} strokeWidth={8} strokeLinecap="round" opacity={1 - burst} />;
      })}
      <g transform={`translate(1310 250) scale(${pop(f, fb + 4)})`}><T x={0} y={70} s={220} w={800} c={C.pink}>?</T></g>
      <Vignette />
    </>
  );
};

/* ---------- 1: AI vs the maths ---------- */
export const S1: React.FC<P> = ({ f }) => {
  const fno = wf(1, "no"), fpat = wf(1, "patterns"), fmath = wf(1, "mathematics"), fleak = wf(1, "leaks");
  const LX = 1390, LY = 540, R = 330;
  const amp = 20 * ramp(f, fpat, fpat + 24);
  const ys = [-210, -126, -42, 42, 126, 210];
  const flash = f >= fno ? Math.max(0, 1 - (f - fno) / 14) : 0;
  const mathItems = ["y² = x³ + 7", "SHA-256", "mod p", "ECDSA"];
  return (
    <>
      <Bg f={f} seed={2} a={C.navy} b={C.purple} blobs={[[330, 540, 520, "C", 0.35], [LX, LY, 700, "V", 0.5]]} />
      {/* streams of "patterns" */}
      {ys.map((yo, i) => {
        const ex = LX - Math.sqrt(R * R - yo * yo) - 10, x0 = 520;
        const d = Array.from({ length: 40 }, (_, k) => { const x = x0 + ((ex - x0) * k) / 39; return `${k ? "L" : "M"} ${x} ${540 + yo + amp * Math.sin(x / 38 + f * 0.22 + i)}`; }).join(" ");
        return (
          <g key={i} opacity={ramp(f, fpat - 6 + i * 2, fpat + 14 + i * 2)}>
            <path d={d} fill="none" stroke={C.cyan} strokeWidth={9} opacity={0.25} filter="url(#b6)" />
            <path d={d} fill="none" stroke={i % 2 ? C.cyan : C.ice} strokeWidth={4} strokeDasharray="16 14" strokeDashoffset={-f * 10} strokeLinecap="round" />
          </g>
        );
      })}
      {/* sparks bouncing off the shield */}
      {f >= fno && ys.map((yo, i) => Array.from({ length: 3 }, (_, k) => {
        const ph = (((f - fno + k * 8 + i * 3) % 26) + 26) % 26 / 26;
        const ex = LX - Math.sqrt(R * R - yo * yo) - 10;
        const ang = Math.PI + (((i * 7 + k * 5) % 9) - 4) * 0.22;
        return <circle key={`${i}-${k}`} cx={ex + Math.cos(ang) * ph * 130} cy={540 + yo + Math.sin(ang) * ph * 130} r={7 * (1 - ph)} fill={C.orange} opacity={1 - ph} />;
      }))}
      {/* shield + lock */}
      <circle cx={LX} cy={LY} r={R} fill="url(#glowC)" opacity={0.28} />
      <circle cx={LX} cy={LY} r={R} fill="none" stroke={C.cyan} strokeWidth={5 + flash * 14} opacity={0.55 + flash * 0.45} />
      <circle cx={LX} cy={LY} r={R - 34} fill="none" stroke={C.violet} strokeWidth={3} strokeDasharray="10 16" strokeDashoffset={f * 1.2} opacity={0.8} />
      <Lock id="s1" x={LX} y={LY - 30} s={2.5} />
      {/* AI side */}
      <Chip x={330} y={540} s={1.1} t={f} />
      {/* spinning maths ring */}
      {f >= fmath - 10 && mathItems.map((m, i) => {
        const a = f * 0.014 + i * (Math.PI / 2), px = LX + Math.cos(a) * 400, py = LY + Math.sin(a) * 345;
        const o = Math.min(1, pop(f, fmath + i * 5));
        return <g key={m} opacity={o}><Pill x={px} y={py} w={m.length * 20 + 56} h={56}><T x={px} y={py + 11} s={30} mono c={C.cream}>{m}</T></Pill></g>;
      })}
      {/* no */}
      <g transform={`translate(900 150) scale(${pop(f, fno) * 0.72}) rotate(${Math.sin(f * 1.6) * 3 * flash})`}>
        <circle r={115} fill={C.navy} fillOpacity={0.9} stroke={C.pink} strokeWidth={8} />
        <Cross x={0} y={0} s={52} c={C.pink} />
      </g>
      {f >= fleak && <g transform={`translate(${LX - R - 30 - ramp(f, fleak, fleak + 30) * 10} 800)`} opacity={ramp(f, fleak, fleak + 10)}>
        <Pill x={-70} y={0} w={330} h={60} stroke={C.pink}><T x={-70} y={11} s={28} c={C.cream}>no pattern leaks</T></Pill>
      </g>}
      <Vignette />
    </>
  );
};

/* ---------- 2: keys, signatures, the one-way trap ---------- */
const G = { x: -1, y: Math.sqrt(6) };
const ecPoints = (() => {
  const out: { n: number; x: number; y: number }[] = [{ n: 1, ...G }];
  let P = { ...G };
  for (let n = 2; n <= 12; n++) {
    let l: number, x3: number, y3: number;
    if (n === 2) { l = (3 * G.x * G.x) / (2 * G.y); x3 = l * l - 2 * G.x; y3 = l * (G.x - x3) - G.y; }
    else { l = (P.y - G.y) / (P.x - G.x); x3 = l * l - P.x - G.x; y3 = l * (P.x - x3) - P.y; }
    P = { x: x3, y: y3 };
    if (Math.abs(x3) < 3.7 && Math.abs(y3) < 7.4) out.push({ n, x: x3, y: y3 });
  }
  return out;
})();
const EX = (x: number) => 960 + x * 175, EY = (y: number) => 590 - y * 46;
const curve = (() => {
  const x0 = -Math.cbrt(7), pts: string[] = [];
  const xs = Array.from({ length: 80 }, (_, i) => x0 + ((3.65 - x0) * i) / 79);
  xs.slice().reverse().forEach((x, i) => pts.push(`${i ? "L" : "M"} ${EX(x)} ${EY(-Math.sqrt(Math.max(0, x ** 3 + 7)))}`));
  xs.slice(1).forEach((x) => pts.push(`L ${EX(x)} ${EY(Math.sqrt(Math.max(0, x ** 3 + 7)))}`));
  return pts.join(" ");
})();

export const S2: React.FC<P> = ({ f }) => {
  const fpriv = wf(2, "private"), fpub = wf(2, "public"), frev = wf(2, "Reversing"), funi = wf(2, "universe", 0, 6), fcoin = wf(2, "coin");
  const draw = ramp(f, 6, 70);
  const hop = Math.min(ecPoints.length, Math.floor(Math.max(0, f - fcoin - 20) / 9));
  const showHops = f > fcoin;
  return (
    <>
      <Bg f={f} seed={3} a={C.navy} b={C.navy2} blobs={[[960, 590, 640, "V", 0.45], [260, 170, 360, "O", 0.35], [1660, 170, 360, "C", 0.35]]} />
      {/* grid */}
      {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={EX(-2 + i * 0.5)} y1={240} x2={EX(-2 + i * 0.5)} y2={900} stroke={C.violet} strokeOpacity={0.22} strokeWidth={2} />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={560} y1={EY(-7 + i * 1.75)} x2={1640} y2={EY(-7 + i * 1.75)} stroke={C.violet} strokeOpacity={0.22} strokeWidth={2} />)}
      <line x1={560} y1={EY(0)} x2={1640} y2={EY(0)} stroke={C.violet} strokeOpacity={0.6} strokeWidth={3} />
      <path d={curve} fill="none" stroke={C.cyan} strokeWidth={14} opacity={0.3} filter="url(#b6)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <path d={curve} fill="none" stroke={C.cyan} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <T x={720} y={345} s={30} mono c={C.cyan} o={ramp(f, 40, 60)}>y² = x³ + 7</T>
      {/* hopping points: the "easy" direction scrambles the curve */}
      {showHops && ecPoints.slice(0, hop + 1).map((p, i) => {
        const q = ecPoints[i - 1];
        return (
          <g key={p.n}>
            {q && <line x1={EX(q.x)} y1={EY(q.y)} x2={EX(p.x)} y2={EY(p.y)} stroke={C.orange} strokeOpacity={0.55} strokeWidth={3} strokeDasharray="8 8" />}
            <circle cx={EX(p.x)} cy={EY(p.y)} r={26 * pop(f, fcoin + 20 + i * 9)} fill="url(#glowO)" />
            <circle cx={EX(p.x)} cy={EY(p.y)} r={11 * pop(f, fcoin + 20 + i * 9)} fill={C.orange} stroke={C.cream} strokeWidth={3} />
            {i < 3 && <T x={EX(p.x) + 22} y={EY(p.y) - 18} s={26} c={C.cream} w={700} a="start" o={pop(f, fcoin + 20 + i * 9)}>{p.n === 1 ? "G" : `${p.n}G`}</T>}
          </g>
        );
      })}
      {/* private -> public */}
      <g transform={`translate(260 190) scale(${pop(f, fpriv)})`}><Key x={0} y={0} s={1.15} /></g>
      <T x={260} y={335} s={34} c={C.cream} o={ramp(f, fpriv + 6, fpriv + 16)}>private key</T>
      <g transform={`translate(1660 180) scale(${pop(f, fpub)})`}><Lock id="s2" x={0} y={0} s={1.15} glow="C" /></g>
      <T x={1660} y={360} s={34} c={C.cream} o={ramp(f, fpub + 6, fpub + 16)}>public key</T>
      <g opacity={ramp(f, fpub + 4, fpub + 24)}>
        <Arrow x1={420} y1={180} x2={1500} y2={180} c={C.cyan} w={10} dash="2 18" off={-f * 2} />
        <Pill x={960} y={150} w={260} h={56} stroke={C.cyan}><T x={930} y={162} s={30} c={C.cyan}>easy</T><Check x={1018} y={150} s={14} c={C.green} /></Pill>
      </g>
      {/* reversing */}
      <g opacity={ramp(f, frev, frev + 16)}>
        <Arrow x1={1500} y1={236} x2={420} y2={236} c={C.pink} w={10} dash="22 16" off={f * 2.5} />
        <circle cx={960} cy={236} r={34} fill={C.navy} stroke={C.pink} strokeWidth={5} />
        <T x={960} y={250} s={44} c={C.pink}>?</T>
      </g>
      {/* time bars */}
      <g opacity={ramp(f, funi - 22, funi - 8)}>
        <T x={160} y={925} s={26} a="start" c={C.ice}>age of the universe · 13.8 billion years</T>
        <rect x={160} y={940} width={1600} height={22} rx={11} fill={C.navy} stroke={C.violet} strokeOpacity={0.6} strokeWidth={2} />
        <rect x={160} y={940} width={150} height={22} rx={11} fill="url(#gOrangeBar)" />
        <T x={160} y={1010} s={26} a="start" c={C.ice}>time to reverse it</T>
        <rect x={160} y={1022} width={1600} height={22} rx={11} fill={C.navy} stroke={C.violet} strokeOpacity={0.6} strokeWidth={2} />
        <rect x={160} y={1022} width={1600 * ramp(f, funi, funi + 40)} height={22} rx={11} fill="url(#gPinkBar)" />
        <T x={1740} y={1010} s={28} a="end" w={800} c={C.pink} o={ramp(f, funi + 30, funi + 44)}>far, far longer ▸</T>
      </g>
      <Vignette />
    </>
  );
};
