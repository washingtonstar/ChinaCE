import React from "react";
import { Composition } from "remotion";
import { Explainer } from "./Explainer";
import timing from "./timing.json";
export const Root: React.FC = () => (
  <Composition id="Explainer" component={Explainer} durationInFrames={timing.frames} fps={30} width={1920} height={1080} />
);
