import type { CSSProperties } from "react";

import { Hall, House, JeepneyArt, Ln, Palm, Store, Tree, Walker, Wash } from "@/components/art";

/**
 * The street that runs through the headline: places to work on the left, home
 * on the right. Narrow screens show the middle of it, so that part has to work
 * on its own. LandingMotion drives the jeepney home as the page scrolls.
 */
export function TownScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 290"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`art overflow-visible ${className ?? ""}`}
    >
      <Wash t={0.5} c="art-lawn" d="M-40 190H1480V216H-40Z" />
      <Wash t={0.7} c="art-road" d="M-40 216H1480V290H-40Z" />
      <Ln d="M-40 190H1480" dur={1.6} />
      <Ln t={0.2} d="M-40 216H1480M-40 290H1480" dur={1.8} thin />
      <path
        d="M-40 253H1480"
        className="thin fade"
        strokeDasharray="18 16"
        strokeOpacity={0.45}
      />

      <g transform="translate(48 190)"><Palm h={128} t={0.5} /></g>
      <g transform="translate(228 190)"><Hall t={0.4} /></g>
      <g transform="translate(424 190)"><Tree t={0.8} /></g>
      <g transform="translate(580 190)"><Store t={0.6} /></g>
      <g transform="translate(706 190)"><Palm h={112} t={0.9} /></g>
      <g transform="translate(830 190) scale(.95)"><House t={0.8} roof="repair" /></g>
      <g transform="translate(1030 190) scale(1.15)"><Tree t={1} /></g>
      <g transform="translate(1098 190) scale(.8)"><Tree t={1.1} /></g>
      <g transform="translate(1238 190) scale(1.05)"><House t={1} roof="fixed" /></g>
      <g transform="translate(1390 190)"><Palm h={140} t={1.1} /></g>

      <g transform="translate(390 206)"><Walker shirt="art-blue" envelope t={1.4} /></g>
      <g transform="translate(1156 206)"><Walker shirt="art-roof" t={1.7} /></g>
      <g transform="translate(1130 206) scale(.72)"><Walker shirt="art-sun" t={1.8} /></g>

      <g transform="translate(600 272) scale(1.1)">
        <g data-hero-jeep>
          <g className="arrive" style={{ "--at": "1.2s" } as CSSProperties}>
            <JeepneyArt />
          </g>
        </g>
      </g>
    </svg>
  );
}
