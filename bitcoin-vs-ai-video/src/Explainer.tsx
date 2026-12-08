import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Defs, durF, startF } from "./kit";
import { S0, S1, S2 } from "./scenes1";
import { S3, S4 } from "./scenes2";
import { S5, S6, S7 } from "./scenes3";
import type { P } from "./scenes1";

const scenes: { C: React.FC<P>; cam: [number, number, number, number] }[] = [
  { C: S0, cam: [-40, 10, 1.0, 1.06] },
  { C: S1, cam: [50, -14, 1.07, 1.0] },
  { C: S2, cam: [-70, 12, 1.0, 1.05] },
  { C: S3, cam: [60, 0, 1.06, 1.0] },
  { C: S4, cam: [-34, -10, 1.0, 1.05] },
  { C: S5, cam: [-90, 8, 1.0, 1.05] },
  { C: S6, cam: [50, 12, 1.06, 1.0] },
  { C: S7, cam: [-70, -12, 1.0, 1.06] },
];

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const dur = durF[i];
  const k = f / dur;
  const [dx, dy, z0, z1] = scenes[i].cam;
  const Sc = scenes[i].C;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx * k}px, ${dy * k}px) scale(${z0 + (z1 - z0) * k})`, overflow: "visible" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ overflow: "visible" }}>
        <Defs />
        <Sc f={f} dur={dur} />
      </svg>
    </AbsoluteFill>
  );
};

export const Explainer: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0a0223", overflow: "hidden" }}>
    <Audio src={staticFile("mix.wav")} />
    {scenes.map((_, i) => (
      <Sequence key={i} from={startF[i]} durationInFrames={durF[i]}>
        <Shot i={i} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
