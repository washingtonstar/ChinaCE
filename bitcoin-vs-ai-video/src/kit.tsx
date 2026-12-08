import React, { useMemo } from "react";
import { Easing, interpolate, spring } from "remotion";
import timing from "./timing.json";

export const C = {
  navy: "#0a0223", navy2: "#1a0a4a", purple: "#3a0f6b", magenta: "#61196f", blue: "#2d4aa3", indigo: "#1c1ea9",
  cyan: "#58ccd2", cyan2: "#19b3cf", ice: "#d6d2ee", cream: "#f6f7eb", orange: "#f7931a", orange2: "#e17747",
  gold: "#eaca27", pink: "#cf539d", green: "#8eeb27", violet: "#7d5bd1",
};
export const FONT = "Inter, 'DejaVu Sans', sans-serif";
export const MONO = "'DejaVu Sans Mono', monospace";

export const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
export const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const pop = (f: number, a: number) =>
  f < a ? 0 : spring({ frame: f - a, fps: 30, config: { damping: 11, stiffness: 170, mass: 0.7 } });

// ---- timing helpers (scene i begins 0.1 s before sentence i)
const S = timing.sentences;
export const startSec = S.map((s, i) => (i === 0 ? 0 : s.start - 0.1));
export const startF = startSec.map((s) => Math.round(s * 30));
export const durF = startF.map((s, i) => (i === S.length - 1 ? timing.frames : startF[i + 1]) - s);
const norm = (s: string) => s.replace(/\W/g, "").toLowerCase();
/** frame (inside scene `sent`) at which `word` is spoken, minus a small lead so visuals land on the cue */
export const wf = (sent: number, word: string, nth = 0, lead = 2) => {
  const ws = timing.words.filter((w) => w.sent === sent && norm(w.w) === norm(word));
  const w = ws[nth];
  if (!w) throw new Error(`word not found: ${sent} ${word}`);
  return Math.max(0, Math.round((w.s - startSec[sent]) * 30) - lead);
};

export const rng = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="gCoin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd98a" /><stop offset=".45" stopColor="#f7931a" /><stop offset="1" stopColor="#a8560a" /></linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b0" /><stop offset=".5" stopColor="#d9a21c" /><stop offset="1" stopColor="#7a4d0a" /></linearGradient>
    <linearGradient id="gChip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a3fd0" /><stop offset="1" stopColor="#1c1ea9" /></linearGradient>
    <linearGradient id="gCyan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fe6ea" /><stop offset=".5" stopColor="#19b3cf" /><stop offset="1" stopColor="#2d4aa3" /></linearGradient>
    <linearGradient id="gPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9ac9" /><stop offset=".5" stopColor="#cf539d" /><stop offset="1" stopColor="#61196f" /></linearGradient>
    <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d8ff8a" /><stop offset=".5" stopColor="#8eeb27" /><stop offset="1" stopColor="#1c9b62" /></linearGradient>
    <linearGradient id="gOrangeBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e17747" /><stop offset="1" stopColor="#f7c04a" /></linearGradient>
    <linearGradient id="gCyanBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2d4aa3" /><stop offset="1" stopColor="#58ccd2" /></linearGradient>
    <linearGradient id="gPinkBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#61196f" /><stop offset="1" stopColor="#ff7fb8" /></linearGradient>
    {[["O", "#f7931a"], ["C", "#58ccd2"], ["P", "#cf539d"], ["V", "#7d5bd1"], ["G", "#8eeb27"]].map(([k, col]) => (
      <radialGradient id={"glow" + k} key={k}><stop offset="0" stopColor={col} stopOpacity=".95" /><stop offset=".45" stopColor={col} stopOpacity=".28" /><stop offset="1" stopColor={col} stopOpacity="0" /></radialGradient>
    ))}
    <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#05010f" stopOpacity="0" /><stop offset="1" stopColor="#05010f" stopOpacity=".6" /></radialGradient>
    <filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
  </defs>
);

type Blob = [number, number, number, string, number];
export const Bg: React.FC<{ f: number; seed: number; a: string; b: string; blobs: Blob[]; drift?: number }> = ({ f, seed, a, b, blobs, drift = 0.25 }) => {
  const stars = useMemo(() => {
    const r = rng(seed * 97);
    return Array.from({ length: 150 }, () => ({ x: r() * 2400, y: r() * 1400 - 160, r: 0.8 + r() * 2.2, t: r() * 6.28, c: r() < 0.2 ? C.cyan : r() < 0.4 ? C.orange2 : C.cream }));
  }, [seed]);
  return (
    <g>
      <defs><linearGradient id={`bg${seed}`} x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-500} y={-400} width={2920} height={1880} fill={`url(#bg${seed})`} />
      {blobs.map(([x, y, r, k, o], i) => (<circle key={i} cx={x + Math.sin(f * 0.02 + i) * 14} cy={y + Math.cos(f * 0.017 + i) * 10} r={r} fill={`url(#glow${k})`} opacity={o} />))}
      {stars.map((s, i) => (<circle key={i} cx={(((s.x - f * drift * s.r) % 2400) + 2400) % 2400 - 240} cy={s.y} r={s.r} fill={s.c} opacity={0.3 + 0.5 * Math.sin(f * 0.06 + s.t) ** 2} />))}
    </g>
  );
};

export const Vignette: React.FC = () => <rect x={-500} y={-400} width={2920} height={1880} fill="url(#vig)" />;

export const T: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "start" | "middle" | "end"; o?: number; mono?: boolean; ls?: number; children: React.ReactNode }> = ({ x, y, s, c = C.cream, w = 700, a = "middle", o = 1, mono, ls, children }) => (
  <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} opacity={o} fontFamily={mono ? MONO : FONT} letterSpacing={ls}>{children}</text>
);

export const Pill: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; stroke?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, fill = C.navy, stroke = C.violet, o = 1, children }) => (
  <g opacity={o}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={fill} fillOpacity={0.88} stroke={stroke} strokeWidth={3} />{children}</g>
);

export const Coin: React.FC<{ x: number; y: number; r: number; spin?: number; glow?: number; tilt?: number }> = ({ x, y, r, spin = 0, glow = 1, tilt = 0 }) => {
  const sx = Math.max(0.04, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.9} fill="url(#glowO)" opacity={0.7 * glow} />
      <g transform={`rotate(${tilt}) scale(${sx} 1)`}>
        <circle r={r} fill="url(#gCoin)" />
        <circle r={r * 0.86} fill="none" stroke="#fff3c4" strokeOpacity={0.6} strokeWidth={r * 0.045} />
        <circle r={r * 0.93} fill="none" stroke="#7a3d03" strokeOpacity={0.55} strokeWidth={r * 0.03} />
        <path d={`M ${-r * 0.72} ${-r * 0.35} A ${r * 0.82} ${r * 0.82} 0 0 1 ${r * 0.2} ${-r * 0.78}`} stroke="#fff6d2" strokeOpacity={0.8} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />
        <path d={`M ${r * 0.74} ${r * 0.3} A ${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.1} ${r * 0.8}`} stroke="#8a4403" strokeOpacity={0.5} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />
        <text x={0} y={r * 0.42} fontSize={r * 1.25} fontWeight={800} fill="#fff7dd" textAnchor="middle" fontFamily={FONT}>B</text>
        <rect x={-r * 0.2} y={-r * 0.74} width={r * 0.075} height={r * 0.2} rx={r * 0.02} fill="#fff7dd" />
        <rect x={r * 0.09} y={-r * 0.74} width={r * 0.075} height={r * 0.2} rx={r * 0.02} fill="#fff7dd" />
        <rect x={-r * 0.2} y={r * 0.54} width={r * 0.075} height={r * 0.2} rx={r * 0.02} fill="#fff7dd" />
        <rect x={r * 0.09} y={r * 0.54} width={r * 0.075} height={r * 0.2} rx={r * 0.02} fill="#fff7dd" />
      </g>
    </g>
  );
};

export const Chip: React.FC<{ x: number; y: number; s: number; t: number; glow?: number }> = ({ x, y, s, t, glow = 1 }) => {
  const nodes = [[-46, -40], [-46, 40], [0, -62], [0, 0], [0, 62], [46, -40], [46, 40]];
  const links = [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 5], [3, 6], [4, 5], [4, 6]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={250} fill="url(#glowC)" opacity={(0.55 + 0.15 * Math.sin(t * 0.12)) * glow} />
      {[-90, -45, 0, 45, 90].map((p) => (
        <g key={p}>
          <rect x={p - 6} y={-158} width={12} height={30} rx={3} fill={C.violet} /><rect x={p - 6} y={128} width={12} height={30} rx={3} fill={C.violet} />
          <rect x={-158} y={p - 6} width={30} height={12} rx={3} fill={C.violet} /><rect x={128} y={p - 6} width={30} height={12} rx={3} fill={C.violet} />
        </g>
      ))}
      <rect x={-128} y={-128} width={256} height={256} rx={34} fill="url(#gChip)" stroke={C.cyan} strokeWidth={5} />
      <rect x={-104} y={-104} width={208} height={208} rx={22} fill="#120838" fillOpacity={0.8} stroke={C.cyan2} strokeOpacity={0.5} strokeWidth={2} />
      <g transform="scale(1.35)">
        {links.map(([a, b], i) => (<line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={C.cyan} strokeOpacity={0.3 + 0.3 * Math.sin(t * 0.15 + i)} strokeWidth={1.6} />))}
        {nodes.map(([nx, ny], i) => (<circle key={i} cx={nx} cy={ny} r={5 + 1.5 * Math.sin(t * 0.2 + i)} fill={C.cyan} opacity={0.75} />))}
      </g>
      <text x={0} y={22} fontSize={78} fontWeight={800} fill={C.cream} textAnchor="middle" fontFamily={FONT} stroke="#120838" strokeWidth={6} paintOrder="stroke">AI</text>
    </g>
  );
};

export const Lock: React.FC<{ id: string; x: number; y: number; s: number; open?: number; c1?: string; c2?: string; glow?: string; o?: number }> = ({ id, x, y, s, open = 0, c1 = "#8fe6ea", c2 = "#2d4aa3", glow, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <defs><linearGradient id={"lk" + id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
    {glow && <circle cy={20} r={150} fill={`url(#glow${glow})`} opacity={0.7} />}
    <g transform={`translate(0 ${-30 * open}) rotate(${-38 * open} 50 -16)`}>
      <path d="M -50 -16 V -68 A 50 50 0 0 1 50 -68 V -16" fill="none" stroke="#2a2570" strokeWidth={30} strokeLinecap="round" />
      <path d="M -50 -16 V -68 A 50 50 0 0 1 50 -68 V -16" fill="none" stroke={C.ice} strokeWidth={20} strokeLinecap="round" />
      <path d="M -50 -40 V -68 A 50 50 0 0 1 -10 -116" fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={5} strokeLinecap="round" />
    </g>
    <rect x={-82} y={-20} width={164} height={134} rx={24} fill={"url(#lk" + id + ")"} />
    <rect x={-82} y={-20} width={164} height={134} rx={24} fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={3} />
    <path d="M -64 4 H 40" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={6} strokeLinecap="round" />
    <path d="M -82 80 Q 0 120 82 80 V 90 Q 82 114 58 114 H -58 Q -82 114 -82 90 Z" fill="#000" fillOpacity={0.18} />
    <circle cy={40} r={16} fill={C.navy} /><path d="M -7 46 L -11 78 H 11 L 7 46 Z" fill={C.navy} />
  </g>
);

export const Key: React.FC<{ x: number; y: number; s: number; rot?: number; o?: number }> = ({ x, y, s, rot = -30, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle r={110} fill="url(#glowO)" opacity={0.5} />
    <circle cx={-52} r={44} fill="none" stroke="url(#gGold)" strokeWidth={26} />
    <circle cx={-52} r={44} fill="none" stroke="#fff6c8" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="60 220" />
    <rect x={-10} y={-13} width={140} height={26} rx={9} fill="url(#gGold)" />
    <rect x={78} y={10} width={20} height={42} rx={6} fill="url(#gGold)" /><rect x={108} y={10} width={20} height={32} rx={6} fill="url(#gGold)" />
    <rect x={-6} y={-9} width={120} height={6} rx={3} fill="#fff6c8" fillOpacity={0.6} />
  </g>
);

export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; w?: number; dash?: string; off?: number; o?: number }> = ({ x1, y1, x2, y2, c, w = 10, dash, off = 0, o = 1 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1); const hl = w * 2.6;
  const ex = x2 - Math.cos(a) * hl * 0.6; const ey = y2 - Math.sin(a) * hl * 0.6;
  const p = (da: number) => `${x2 - Math.cos(a + da) * hl},${y2 - Math.sin(a + da) * hl}`;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={off} />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={c} />
    </g>
  );
};

export const Check: React.FC<{ x: number; y: number; s: number; c: string; o?: number }> = ({ x, y, s, c, o = 1 }) => (
  <path d={`M ${x - s} ${y} L ${x - s * 0.3} ${y + s * 0.7} L ${x + s} ${y - s * 0.7}`} fill="none" stroke={c} strokeWidth={s * 0.4} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
export const Cross: React.FC<{ x: number; y: number; s: number; c: string; o?: number }> = ({ x, y, s, c, o = 1 }) => (
  <g opacity={o} stroke={c} strokeWidth={s * 0.38} strokeLinecap="round"><line x1={x - s} y1={y - s} x2={x + s} y2={y + s} /><line x1={x + s} y1={y - s} x2={x - s} y2={y + s} /></g>
);
