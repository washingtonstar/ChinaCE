import React from "react";
import { Arrow, Bg, C, Check, Chip, Coin, Cross, Key, Lock, MONO, Pill, T, Vignette, lin, pop, ramp, rng, wf } from "./kit";
import type { P } from "./scenes1";

/* ---------- 5: the qubit gap ---------- */
const AX = (n: number) => 200 + ((Math.log10(n) - 2) / 5) * 1520;

export const S5: React.FC<P> = ({ f }) => {
  const ft = wf(5, "thousand"), fm = wf(5, "millions"), fai = wf(5, "AI"), fgap = wf(5, "close");
  const AY = 570;
  const move = ramp(f, fai + 6, fai + 120) * 0.22; // AI nudges today's marker (log10 units)
  const tx = AX(1000 * 10 ** move);
  const ticks: [number, string][] = [[100, "100"], [1e3, "1,000"], [1e4, "10K"], [1e5, "100K"], [1e6, "1M"], [1e7, "10M"]];
  const nz = ramp(f, fm - 20, fm + 10);
  return (
    <>
      <Bg f={f} seed={6} a={C.navy} b={C.navy2} blobs={[[tx, AY, 480, "C", 0.4], [1500, AY, 620, "P", 0.35]]} />
      {/* faint qubit lattice */}
      {Array.from({ length: 7 }, (_, r) => Array.from({ length: 16 }, (_, c) => <circle key={`${r}-${c}`} cx={150 + c * 110} cy={140 + r * 62} r={4} fill={C.violet} opacity={0.35 + 0.25 * Math.sin(f * 0.05 + r + c)} />))}
      <T x={960} y={120} s={44} c={C.cream} o={ramp(f, 0, 14)}>physical qubits · log scale</T>
      {/* needed band */}
      <g opacity={nz}>
        <rect x={AX(1e5)} y={AY - 190} width={AX(1e7) - AX(1e5)} height={190} rx={18} fill="url(#glowP)" opacity={0.55} />
        <rect x={AX(1e5)} y={AY - 190} width={AX(1e7) - AX(1e5)} height={190} rx={18} fill="none" stroke={C.pink} strokeWidth={4} strokeDasharray="14 10" />
        <T x={(AX(1e5) + AX(1e7)) / 2} y={AY - 120} s={34} c={C.cream}>needed to break the keys</T>
        <T x={(AX(1e5) + AX(1e7)) / 2} y={AY - 74} s={28} c={C.pink} w={600}>hundreds of thousands to millions</T>
      </g>
      {/* axis */}
      <line x1={AX(100)} y1={AY} x2={AX(1e7)} y2={AY} stroke={C.ice} strokeWidth={6} strokeLinecap="round" />
      {ticks.map(([n, l]) => (<g key={l}><line x1={AX(n)} y1={AY - 14} x2={AX(n)} y2={AY + 14} stroke={C.ice} strokeWidth={4} /><T x={AX(n)} y={AY + 58} s={28} c={C.ice} w={500}>{l}</T></g>))}
      {/* today marker */}
      <g opacity={ramp(f, ft - 4, ft + 6)}>
        <circle cx={tx} cy={AY} r={90} fill="url(#glowC)" />
        <circle cx={tx} cy={AY} r={20 * pop(f, ft)} fill={C.cyan} stroke={C.cream} strokeWidth={5} />
        <line x1={tx} y1={AY - 24} x2={tx} y2={AY - 150} stroke={C.cyan} strokeWidth={4} />
        <Pill x={tx + 30} y={AY - 190} w={430} h={84} stroke={C.cyan}>
          <T x={tx + 30} y={AY - 192} s={30} c={C.cream}>today: about 1,000</T>
          <T x={tx + 30} y={AY - 160} s={24} c={C.cyan} w={500}>noisy qubits</T>
        </Pill>
      </g>
      {/* the gap */}
      <g opacity={ramp(f, fm + 14, fm + 30)}>
        <Arrow x1={tx + 40} y1={AY + 150} x2={AX(1e5) - 10} y2={AY + 150} c={C.orange} w={8} />
        <Arrow x1={AX(1e5) - 40} y1={AY + 150} x2={tx + 10} y2={AY + 150} c={C.orange} w={8} />
        <T x={(tx + AX(1e5)) / 2} y={AY + 215} s={40} c={C.orange} w={800}>the gap: ~{Math.round(100 / 10 ** move)}×</T>
      </g>
      {/* AI nudges the marker */}
      <g opacity={ramp(f, fai, fai + 10)} transform={`translate(${(tx + AX(1e5)) / 2} ${AY + 350}) scale(${0.4 * pop(f, fai)})`}>
        <Chip x={0} y={0} s={1} t={f} />
      </g>
      <g opacity={ramp(f, fai + 8, fai + 24)}>
        <Arrow x1={(tx + AX(1e5)) / 2 - 130} y1={AY + 350} x2={(tx + AX(1e5)) / 2 - 330 + 20} y2={AY + 350} c={C.cyan} w={8} />
        <T x={(tx + AX(1e5)) / 2 + 90} y={AY + 362} s={30} a="start" c={C.cream}>AI speeds up the research</T>
      </g>
      <Vignette />
    </>
  );
};

/* ---------- 6: exposed public keys ---------- */
const exposedSet = (() => {
  const r = rng(42); const idx = Array.from({ length: 112 }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return new Set(idx.slice(0, 28));
})();
const exposedList = Array.from(exposedSet).sort((a, b) => a - b);
export const S6: React.FC<P> = ({ f }) => {
  const fq = wf(6, "quarter"), fe = wf(6, "exposed"), ft = wf(6, "targets");
  const tile = (i: number) => ({ x: 215 + (i % 16) * 100, y: 200 + Math.floor(i / 16) * 105 });
  const lockT = Math.floor(Math.max(0, f - ft) / 9);
  const cur = exposedList[Math.min(exposedList.length - 1, lockT * 2)];
  const cp = tile(cur);
  const ring = ramp(f, fq, fq + 26);
  return (
    <>
      <Bg f={f} seed={7} a={C.navy} b={"#2a0a58"} blobs={[[960, 540, 800, "V", 0.45], [1500, 400, 400, "P", 0.3]]} />
      {Array.from({ length: 112 }, (_, i) => {
        const { x, y } = tile(i); const ex = exposedSet.has(i); const k = ramp(f, i * 0.35, i * 0.35 + 14);
        const open = ex ? ramp(f, fe, fe + 14) : 0;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            {ex && open > 0 && <circle r={64} fill="url(#glowP)" opacity={0.9 * open} />}
            <rect x={-42} y={-42} width={84} height={84} rx={18} fill={C.navy} fillOpacity={0.85} stroke={ex && open > 0 ? C.pink : C.cyan2} strokeOpacity={ex && open > 0 ? 1 : 0.45} strokeWidth={3} />
            <Lock id={`t${i}`} x={0} y={10} s={0.3} open={open} c1={ex && open > 0 ? "#ffb0d6" : "#8fe6ea"} c2={ex && open > 0 ? "#61196f" : "#2d4aa3"} />
          </g>
        );
      })}
      {/* ring chart */}
      <g transform={`translate(960 545) scale(${pop(f, fq)})`}>
        <circle r={236} fill={C.navy} fillOpacity={0.93} stroke={C.violet} strokeWidth={4} />
        <circle r={170} fill="none" stroke={C.cyan2} strokeOpacity={0.6} strokeWidth={34} />
        <circle r={170} fill="none" stroke="url(#gPinkBar)" strokeWidth={34} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 170 * 0.25 * ring} ${2 * Math.PI * 170}`} transform="rotate(-90)" />
        <T x={0} y={26} s={92} w={800} c={C.cream}>≈25%</T>
        <T x={0} y={74} s={26} c={C.pink} w={600}>public key exposed</T>
        <T x={0} y={112} s={20} c={C.ice} w={500} o={0.8}>estimates vary</T>
      </g>
      {/* reticle */}
      {f >= ft && (
        <g transform={`translate(${cp.x} ${cp.y})`} opacity={ramp(f, ft, ft + 6)}>
          <circle r={58 - 8 * Math.sin(f * 0.5)} fill="none" stroke={C.cream} strokeWidth={5} />
          {[0, 90, 180, 270].map((a) => <line key={a} x1={Math.cos((a * Math.PI) / 180) * 40} y1={Math.sin((a * Math.PI) / 180) * 40} x2={Math.cos((a * Math.PI) / 180) * 80} y2={Math.sin((a * Math.PI) / 180) * 80} stroke={C.cream} strokeWidth={5} strokeLinecap="round" />)}
        </g>
      )}
      <g opacity={ramp(f, fe + 10, fe + 26)}>
        <Pill x={330} y={1000} w={420} h={52} stroke={C.pink}><T x={330} y={1011} s={26} c={C.cream}>exposed public key</T></Pill>
        <Pill x={780} y={1000} w={420} h={52} stroke={C.cyan2}><T x={780} y={1011} s={26} c={C.cream}>hidden behind a hash</T></Pill>
      </g>
      <Vignette />
    </>
  );
};

/* ---------- 7: the fix ---------- */
export const S7: React.FC<P> = ({ f, dur }) => {
  const ffix = wf(7, "fix"), fnist = wf(7, "NIST"), fup = wf(7, "upgrade"), fmove = wf(7, "move"), farr = wf(7, "arrives");
  const nv = pop(f, ffix);
  const hexes = Array.from({ length: 7 }, (_, i) => i);
  const t = ramp(f, fmove, fmove + 90);
  return (
    <>
      <Bg f={f} seed={8} a={C.navy} b={"#17084a"} blobs={[[480, 540, 560, "O", 0.35], [1440, 540, 640, "C", 0.45], [960, 980, 700, "V", 0.4]]} />
      {/* old vault */}
      <g transform="translate(470 470)">
        <circle r={230} fill="url(#glowO)" opacity={0.4} />
        <Lock id="s7a" x={0} y={-10} s={2.1} c1="#ffd29a" c2="#8a3b05" open={0.75 * ramp(f, farr - 20, farr)} />
        <Pill x={0} y={250} w={410} h={56} stroke={C.orange}><T x={0} y={261} s={28} c={C.cream}>ECDSA · quantum-weak</T></Pill>
        <path d="M -40 -40 L -10 10 L -45 30 L -5 80" fill="none" stroke={C.pink} strokeWidth={6} strokeLinecap="round" opacity={ramp(f, farr, farr + 8)} />
      </g>
      {/* gate */}
      <g opacity={ramp(f, fup - 6, fup + 10)}>
        <path d="M 800 760 V 410 A 160 160 0 0 1 1120 410 V 760" fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
        <path d="M 800 760 V 410 A 160 160 0 0 1 1120 410 V 760" fill="none" stroke={C.cyan} strokeWidth={3} strokeDasharray="4 22" strokeDashoffset={-f} />
        <Arrow x1={700} y1={600} x2={1220} y2={600} c={C.cyan} w={8} dash="2 18" off={-f * 2} />
      </g>
      {/* coins migrating */}
      {Array.from({ length: 6 }, (_, i) => {
        const k = Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
        const x = 470 + (1440 - 470) * k, y = 470 + (540 - 470) * k - Math.sin(k * Math.PI) * 130 + (i - 2.5) * 12 * Math.sin(k * Math.PI);
        return f >= fmove ? <g key={i} opacity={k > 0 && k < 1 ? 1 : k >= 1 ? 0 : 0}><Coin x={x} y={y} r={34} spin={f * 0.15 + i} glow={0.5} /></g> : null;
      })}
      {/* new vault: lattice shield */}
      <g transform={`translate(1440 470) scale(${nv})`}>
        <circle r={300} fill="url(#glowC)" opacity={0.55} />
        <path d="M 0 -250 L 215 -125 V 105 Q 215 215 0 280 Q -215 215 -215 105 V -125 Z" fill="#12083a" fillOpacity={0.9} stroke={C.cyan} strokeWidth={8} />
        {hexes.map((i) => { const a = (i / 6) * Math.PI * 2; const cx = i === 6 ? 0 : Math.cos(a) * 118, cy = (i === 6 ? 0 : Math.sin(a) * 118) - 10; return <polygon key={i} points={Array.from({ length: 6 }, (_, k) => `${cx + Math.cos((k * Math.PI) / 3) * 62},${cy + Math.sin((k * Math.PI) / 3) * 62}`).join(" ")} fill="none" stroke={C.cyan2} strokeOpacity={0.55} strokeWidth={3} />; })}
        <Lock id="s7b" x={0} y={-10} s={1.25} c1="#d8ff8a" c2="#1c9b62" glow="G" />
        <Pill x={0} y={345} w={470} h={56} stroke={C.green}><T x={0} y={356} s={28} c={C.cream}>post-quantum signatures</T></Pill>
      </g>
      <g transform={`translate(1190 160) scale(${pop(f, fnist)})`}>
        <Pill x={0} y={0} w={330} h={64} stroke={C.gold}><T x={0} y={11} s={30} c={C.gold} w={800}>NIST standard</T></Pill>
      </g>
      {/* Q-Day countdown ring + closing line */}
      <g transform="translate(960 900)" opacity={ramp(f, farr - 30, farr - 14)}>
        <T x={0} y={14} s={54} w={800} c={C.cream} ls={1}>Upgrade before Q-Day</T>
        <T x={0} y={96} s={26} w={500} c={C.ice} o={0.85}>Q-Day: when a quantum computer can break today’s signatures</T>
        <rect x={-380} y={44} width={760} height={10} rx={5} fill={C.navy} stroke={C.violet} strokeOpacity={0.6} strokeWidth={2} />
        <rect x={-380} y={44} width={760 * lin(f, farr - 30, dur - 10) * 0.82} height={10} rx={5} fill="url(#gPinkBar)" />
      </g>
      <Vignette />
    </>
  );
};
