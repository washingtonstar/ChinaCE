import React from "react";
import { Arrow, Bg, C, Check, Chip, Coin, Cross, Key, Lock, MONO, Pill, T, Vignette, lin, pop, ramp, rng, wf } from "./kit";
import type { P } from "./scenes1";

/* ---------- 3: the quantum computer ---------- */
export const S3: React.FC<P> = ({ f }) => {
  const fq = wf(3, "quantum"), fs = wf(3, "Shors"), fh = wf(3, "hours");
  const pulse = Math.sin(f * 0.16) * 0.5 + 0.5;
  const plates = [{ y: 0, rx: 235 }, { y: 150, rx: 190 }, { y: 290, rx: 145 }, { y: 420, rx: 100 }, { y: 530, rx: 58 }];
  const q = ramp(f, fq, fq + 20);
  const qubits = Array.from({ length: 8 }, (_, i) => i);
  const cl = lin(f, fh, fh + 30);
  return (
    <>
      <Bg f={f} seed={4} a={"#080120"} b={C.navy2} blobs={[[560, 560, 640, "C", 0.4], [1300, 520, 620, "V", 0.4]]} />
      <g transform="translate(560 130)">
        <ellipse cx={0} cy={640} rx={260} ry={40} fill="url(#glowC)" opacity={0.55 + 0.3 * pulse * q} />
        {[-165, -75, 75, 165].map((rx, i) => <line key={i} x1={rx} y1={0} x2={rx * 0.28} y2={530} stroke="url(#gGold)" strokeWidth={7} opacity={0.9} />)}
        {[-30, 30].map((rx, i) => <line key={i} x1={rx} y1={0} x2={rx * 0.6} y2={560} stroke="#fff0b0" strokeOpacity={0.5} strokeWidth={3} />)}
        {plates.map((p, i) => (
          <g key={i} opacity={ramp(f, 4 + i * 5, 22 + i * 5)} transform={`translate(0 ${-30 * (1 - ramp(f, 4 + i * 5, 22 + i * 5))})`}>
            <ellipse cx={0} cy={p.y + 20} rx={p.rx} ry={p.rx * 0.16} fill="#5b3a06" />
            <ellipse cx={0} cy={p.y} rx={p.rx} ry={p.rx * 0.16} fill="url(#gGold)" stroke="#fff0b0" strokeOpacity={0.5} strokeWidth={3} />
            <ellipse cx={0} cy={p.y} rx={p.rx * 0.55} ry={p.rx * 0.07} fill="#7a4d0a" fillOpacity={0.55} />
          </g>
        ))}
        <rect x={-46} y={540} width={92} height={70} rx={14} fill="url(#gChip)" stroke={C.cyan} strokeWidth={4} opacity={ramp(f, 26, 40)} />
        {qubits.map((i) => {
          const a = f * 0.08 + (i * Math.PI * 2) / 8, rr = 80 + 14 * Math.sin(f * 0.1 + i);
          return <circle key={i} cx={Math.cos(a) * rr} cy={640 + Math.sin(a) * rr * 0.28} r={7 * q} fill={i % 2 ? C.cyan : C.pink} opacity={0.9} />;
        })}
        <circle cx={0} cy={640} r={80 + 160 * q * (1 - lin(f, fq + 20, fq + 50) * 0.3)} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5 * (1 - lin(f, fq, fq + 50))} />
      </g>
      <Pill x={560} y={915} w={470} h={58} stroke={C.cyan} o={ramp(f, fq, fq + 14)}><T x={560} y={927} s={30} c={C.cream}>quantum computer</T></Pill>
      {/* lock -> key */}
      <Lock id="s3" x={1280} y={250} s={1.5} glow="C" />
      <g transform={`translate(1280 760) scale(${pop(f, fs + 14)})`}><Key x={0} y={0} s={1.4} rot={-20} /></g>
      <g opacity={ramp(f, fs, fs + 14)}>
        <Arrow x1={1280} y1={440} x2={1280} y2={660} c={C.green} w={12} dash="2 20" off={-f * 2.2} />
        <Pill x={1280} y={550} w={400} h={62} stroke={C.green}><T x={1280} y={562} s={32} c={C.cream}>Shor’s algorithm</T></Pill>
      </g>
      {/* time */}
      <g opacity={ramp(f, fs, fs + 18)}>
        <T x={1650} y={420} s={44} c={C.pink}>∞ years</T>
        <line x1={1560} y1={410} x2={1740} y2={410} stroke={C.pink} strokeWidth={6} opacity={ramp(f, fh - 6, fh + 6)} />
      </g>
      <g transform={`translate(1650 650) scale(${pop(f, fh)})`}>
        <circle r={110} fill="url(#glowG)" opacity={0.7} />
        <circle r={86} fill={C.navy} stroke={C.green} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={Math.cos((i * Math.PI) / 6) * 70} y1={Math.sin((i * Math.PI) / 6) * 70} x2={Math.cos((i * Math.PI) / 6) * 78} y2={Math.sin((i * Math.PI) / 6) * 78} stroke={C.ice} strokeWidth={4} />)}
        <line x1={0} y1={0} x2={Math.cos(cl * 18 - Math.PI / 2) * 60} y2={Math.sin(cl * 18 - Math.PI / 2) * 60} stroke={C.green} strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.cos(cl * 1.5 - Math.PI / 2) * 38} y2={Math.sin(cl * 1.5 - Math.PI / 2) * 38} stroke={C.cream} strokeWidth={8} strokeLinecap="round" />
        <circle r={9} fill={C.cream} />
      </g>
      <T x={1650} y={820} s={56} w={800} c={C.green} o={ramp(f, fh + 4, fh + 16)}>hours</T>
      <Vignette />
    </>
  );
};

/* ---------- 4: mining & hashes are safer ---------- */
export const S4: React.FC<P> = ({ f }) => {
  const fm = wf(4, "Mining"), fh = wf(4, "halves"), fp = wf(4, "plenty");
  const r = rng(11);
  const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("");
  const rows = [hex(14), hex(14), hex(14)];
  const half = ramp(f, fh, fh + 26);
  const barW = 1400 * (1 - 0.5 * half);
  return (
    <>
      <Bg f={f} seed={5} a={C.navy} b={"#240a52"} blobs={[[960, 300, 700, "O", 0.3], [960, 760, 700, "C", 0.28]]} />
      {[0, 1, 2].map((i) => {
        const x = 420 + i * 540, s = pop(f, 6 + i * 7);
        return (
          <g key={i} transform={`translate(${x} 270) scale(${s})`}>
            {i < 2 && <g transform="scale(1)"><line x1={130} y1={0} x2={410} y2={0} stroke={C.cyan} strokeOpacity={0.6} strokeWidth={4} strokeDasharray="6 12" strokeDashoffset={-f * 1.5} /></g>}
            <circle r={190} fill="url(#glowO)" opacity={0.35} />
            <rect x={-130} y={-110} width={260} height={220} rx={26} fill="url(#gChip)" stroke={C.orange} strokeWidth={5} />
            <rect x={-130} y={-110} width={260} height={46} rx={23} fill={C.orange} fillOpacity={0.9} />
            <T x={0} y={-76} s={26} c="#2a0f00" w={800}>block {i + 1}</T>
            <T x={0} y={-6} s={20} mono c={C.cyan} o={0.4 + 0.5 * Math.abs(Math.sin(f * 0.1 + i))}>{rows[0].slice(0, 12)}</T>
            <T x={0} y={26} s={20} mono c={C.ice} o={0.8}>{"0000" + rows[1].slice(0, 8)}</T>
            <T x={0} y={58} s={20} mono c={C.cyan} o={0.4 + 0.5 * Math.abs(Math.cos(f * 0.1 + i))}>{rows[2].slice(0, 12)}</T>
          </g>
        );
      })}
      <g opacity={ramp(f, fm + 8, fm + 24)}>
        <T x={260} y={575} s={34} a="start" c={C.ice} w={600}>SHA-256 hash · security today</T>
        <rect x={260} y={600} width={1400} height={74} rx={37} fill={C.navy} stroke={C.violet} strokeOpacity={0.6} strokeWidth={3} />
        <rect x={260} y={600} width={1400} height={74} rx={37} fill="url(#gCyanBar)" />
        <T x={1620} y={650} s={40} a="end" w={800} c={C.cream}>256 bits</T>
      </g>
      <g opacity={ramp(f, fh - 20, fh - 6)}>
        <T x={260} y={745} s={34} a="start" c={C.ice} w={600}>after quantum search</T>
        <rect x={260} y={770} width={1400} height={74} rx={37} fill={C.navy} stroke={C.violet} strokeOpacity={0.6} strokeWidth={3} />
        <rect x={260} y={770} width={barW} height={74} rx={37} fill="url(#gOrangeBar)" />
        <T x={260 + barW - 40} y={820} s={40} a="end" w={800} c="#2a0f00">{half > 0.6 ? "128 bits" : "256 bits"}</T>
        <line x1={260 + barW} y1={760} x2={260 + barW} y2={860} stroke={C.cream} strokeWidth={3} strokeDasharray="6 8" opacity={half > 0 ? 0.8 : 0} />
      </g>
      <g opacity={ramp(f, fp - 4, fp + 10)}>
        <Check x={1560} y={930} s={26} c={C.green} />
        <T x={260} y={945} s={36} a="start" c={C.cream} w={700}>2¹²⁸ ≈ 3.4 × 10³⁸ steps · still plenty</T>
      </g>
      <Vignette />
    </>
  );
};
