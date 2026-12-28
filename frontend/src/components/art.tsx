import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/*
 * Line drawings that sketch themselves in (see "Line drawings" in globals.css).
 * Each building stands on y = 0, centred on x = 0, so scenes can place them.
 */

const at = (seconds: number, dur?: number) =>
  ({ "--at": `${seconds}s`, ...(dur ? { "--dur": `${dur}s` } : {}) }) as CSSProperties;

/** A line that draws itself. */
export function Ln({
  d,
  t = 0,
  dur,
  thin,
  color,
}: {
  d: string;
  t?: number;
  dur?: number;
  thin?: boolean;
  color?: string;
}) {
  return (
    <path
      d={d}
      pathLength={1}
      className={thin ? "ln thin" : "ln"}
      style={{ ...at(t, dur), stroke: color }}
    />
  );
}

/** A flat wash of colour behind the lines. */
export function Wash({ d, c, t = 0.6 }: { d: string; c: string; t?: number }) {
  return (
    <path d={d} className="wash" style={{ ...at(t), fill: `var(--${c})` }} />
  );
}

export function Hall({ t = 0 }: { t?: number }) {
  const windows = [-114, -90, -66, 52, 76, 100]
    .flatMap((x) => [`M${x} -82h14v22h-14z`, `M${x} -36h14v22h-14z`])
    .join("");
  return (
    <g>
      <Wash t={t + 0.7} c="art-wall" d="M-125 0V-92H-52L0 -126L52 -92H125V0Z" />
      <Wash t={t + 1.2} c="art-blue" d="M0 -170h15v18h-15z" />
      <Wash t={t + 1.2} c="art-pin" d="M15 -170h15v18h-15z" />
      <Ln t={t} d="M-125 0V-92M125 0V-92M-131 -92H131" dur={1.1} />
      <Ln t={t + 0.4} d="M-54 -92L0 -127L54 -92" />
      <Ln t={t + 0.8} d="M0 -127V-172M0 -170h30v18h-30" dur={0.7} />
      <Ln
        t={t + 0.5}
        d="M-46 -8V-92M-38 -8V-92M-20 -8V-92M-12 -8V-92M12 -8V-92M20 -8V-92M38 -8V-92M46 -8V-92"
        thin
      />
      <Ln t={t + 0.7} d="M-52 0V-8H52V0M-125 -48H-46M46 -48H125" />
      <Ln t={t + 0.9} d={windows} thin />
      <Ln t={t + 1} d="M-6 -8V-40a6 6 0 0 1 12 0V-8" thin />
      <Ln t={t + 1.1} d="M-9 -104a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M0 -109V-104H4" thin />
    </g>
  );
}

export function Store({ t = 0, hiring = true }: { t?: number; hiring?: boolean }) {
  const scallops = "a11.5 9 0 0 1 -23 0".repeat(8);
  return (
    <g>
      <Wash t={t + 0.7} c="art-wall" d="M-80 0V-124H80V0Z" />
      <Wash t={t + 0.9} c="art-blue" d="M-66 -18V-58H2V-18ZM20 0V-58H58V0Z" />
      <Ln t={t} d="M-80 0V-94M80 0V-94M-86 -94V-126H86V-94Z" dur={1.2} />
      <text
        x="0"
        y="-105"
        textAnchor="middle"
        className="fade font-mono"
        style={{ ...at(t + 1), fill: "currentColor", stroke: "none", fontSize: 14, letterSpacing: 3 }}
      >
        HARDWARE
      </text>
      <Ln t={t + 0.6} d="M-66 -18V-58H2V-18ZM20 0V-58H58V0" />
      <Ln t={t + 0.9} d="M-66 -31H2M-58 -31v-9h8v9M-46 -31v-14h6v14M-14 -31v-11h10v11M52 -28v5" thin />
      <Wash t={t + 0.9} c="art-roof" d={`M-84 -94H84L92 -70${scallops}Z`} />
      <Ln t={t + 0.5} d={`M-84 -94L-92 -70M84 -94L92 -70${scallops}`} dur={1.3} />
      <Ln
        t={t + 0.9}
        d="M-63 -94L-69 -70M-42 -94L-46 -70M-21 -94L-23 -70M0 -94V-70M21 -94L23 -70M42 -94L46 -70M63 -94L69 -70"
        thin
      />
      {hiring ? (
        <g className="pop" style={at(t + 1.5)}>
          <path d="M-36 -54h24v30h-24z" style={{ fill: "var(--c-paper)" }} />
          <path d="M-31 -45h14M-31 -39h14M-31 -33h8" className="thin" />
          <circle cx="-24" cy="-54" r="2.6" className="thin" style={{ fill: "var(--art-pin)" }} />
        </g>
      ) : null}
    </g>
  );
}

export function House({
  t = 0,
  roof,
}: {
  t?: number;
  roof: "leaking" | "repair" | "fixed";
}) {
  return (
    <g>
      <Wash t={t + 0.7} c="art-wall" d="M-70 0V-64H70V0Z" />
      <Wash t={t + 0.8} c="art-roof" d="M-92 -62L-58 -116H58L92 -62Z" />
      <Wash
        t={t + 0.9}
        c={roof === "fixed" ? "art-sun" : "art-blue"}
        d="M16 -16V-46H54V-16Z"
      />
      <Ln t={t} d="M-70 0V-62M70 0V-62M-92 -62L-58 -116H58L92 -62Z" dur={1.2} />
      <Ln
        t={t + 0.7}
        d="M-44 -116L-68 -62M-28 -116L-44 -62M-10 -116L-16 -62M10 -116L16 -62M28 -116L44 -62M44 -116L68 -62"
        thin
      />
      <Ln t={t + 0.6} d="M-46 0V-46H-20V0M16 -16V-46H54V-16Z" />
      <Ln t={t + 0.9} d="M35 -46V-16M16 -31H54M-26 -23h.5M-52 0V5H-14V0" thin />
      {roof === "leaking" ? (
        <g className="fade" style={at(t + 1.1)}>
          <path
            d="M10 -98l12 5l11 -6l-4 12l7 10l-14 -2l-12 6l2 -13z"
            style={{ fill: "currentColor" }}
          />
        </g>
      ) : (
        <g className="fade" style={at(t + 1.1)}>
          <path d="M4 -104h34l5 28h-41z" style={{ fill: "var(--c-paper)" }} />
          <path d="M12 -104l-1 28M21 -104v28M30 -104l3 28" className="thin" />
        </g>
      )}
      {roof === "repair" ? (
        <g>
          <Ln t={t + 1} d="M104 0L78 -76M116 -3L90 -79M101 -9l12 -3M96 -24l12 -3M91 -39l12 -3M86 -54l12 -3" />
          <g className="fade" style={at(t + 1.4)}>
            {/* Mang Tonyo, kneeling on the roof */}
            <path d="M48 -86L40 -98H60L68 -80Z" style={{ fill: "var(--art-hair)" }} />
            <path d="M42 -98Q42 -122 53 -123Q64 -121 62 -98Z" style={{ fill: "var(--art-blue)" }} />
            <circle cx="50" cy="-132" r="8" style={{ fill: "var(--art-skin)" }} />
            <path d="M39 -134Q42 -142 51 -142Q59 -141 59 -133Z" style={{ fill: "var(--art-sun)" }} />
            <g className="tap" style={{ transformOrigin: "50px -114px" }}>
              <path d="M50 -114L34 -108L24 -104" />
              <path d="M28 -112L22 -98M18 -101l8 3" />
            </g>
          </g>
        </g>
      ) : null}
    </g>
  );
}

export function Palm({ h = 110, t = 0 }: { h?: number; t?: number }) {
  const fronds = "M0 0C-10 -14 -28 -16 -38 -4C-26 -8 -12 -6 0 0C-8 -22 -20 -32 -32 -30C-20 -26 -8 -14 0 0C-2 -22 8 -34 20 -36C12 -26 6 -14 0 0C10 -16 28 -20 38 -8C26 -10 12 -6 0 0C14 -6 28 4 30 16C22 6 12 2 0 0C-12 -2 -26 6 -30 18C-20 6 -10 2 0 0Z";
  return (
    <g>
      <Ln t={t} d={`M-3 0Q-8 ${-h * 0.6} 6 ${-h}M4 0Q0 ${-h * 0.6} 10 ${-h}`} thin />
      <g transform={`translate(8 ${-h})`}>
        <Wash t={t + 0.5} c="art-leaf" d={fronds} />
        <Ln t={t + 0.4} d={fronds} dur={1.3} thin />
      </g>
    </g>
  );
}

export function Tree({ t = 0 }: { t?: number }) {
  const crown = "M-8 -30C-34 -26 -40 -52 -24 -60C-28 -82 0 -92 10 -76C32 -80 40 -54 26 -46C28 -32 14 -28 6 -30Z";
  return (
    <g>
      <Wash t={t + 0.4} c="art-leaf" d={crown} />
      <Ln t={t} d={crown} dur={1.2} thin />
      <Ln t={t + 0.3} d="M-3 0V-44M3 0V-34M-3 -34L-12 -46M3 -40L12 -52" thin />
    </g>
  );
}

export function Cloud({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="drift">
        <Ln
          t={t}
          color="var(--art-cloud)"
          d="M-30 10C-42 10 -42 -6 -28 -6C-28 -20 -8 -24 -2 -12C8 -22 26 -14 24 -4C38 -6 40 10 28 10Z"
        />
      </g>
    </g>
  );
}

/** Small standing figure, seen from behind. */
export function Walker({ shirt, envelope, t }: { shirt: string; envelope?: boolean; t: number }) {
  return (
    <g>
      <Wash t={t + 0.4} c={shirt} d="M-10 -26L-11 -48Q-10 -56 0 -56Q10 -56 11 -48L10 -26Z" />
      <Ln t={t} d="M-10 -26L-11 -48Q-10 -56 0 -56Q10 -56 11 -48L10 -26ZM-7 -26L-6 0M7 -26L6 0M0 -24V-2M-15 -28L-11 -47M15 -28L11 -47" thin />
      <Wash t={t + 0.4} c="art-hair" d="M-7.5 -65a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0" />
      <Ln t={t} d="M-7.5 -65a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0" thin />
      {envelope ? (
        <g>
          <Wash t={t + 0.5} c="art-kraft" d="M11 -36H31V-20H11Z" />
          <Ln t={t + 0.3} d="M11 -36H31V-20H11ZM11 -36L21 -28L31 -36" thin />
        </g>
      ) : null}
    </g>
  );
}

/** Drives to the right. Wheels turn through `.spin`. */
export function JeepneyArt() {
  return (
    <g>
      <path
        d="M-94 -14V-60H46L56 -42H84Q94 -42 94 -32V-14Z"
        className="wash"
        style={{ fill: "var(--art-sun)" }}
      />
      <path d="M-84 -36V-54H40L48 -36Z" className="wash" style={{ fill: "var(--c-paper)" }} />
      <path d="M-94 -32H94V-25H-94Z" className="wash" style={{ fill: "var(--art-pin)" }} />
      <path d="M-100 -66H50V-60H-100Z" style={{ fill: "var(--art-blue)" }} />
      <path d="M-94 -14V-60M46 -60L56 -42H84Q94 -42 94 -32V-14M-94 -14H94" />
      <path d="M-84 -36V-54H40L48 -36ZM-94 -32H94M-94 -25H94" className="thin" />
      <path d="M-60 -54V-36M-36 -54V-36M-12 -54V-36M12 -54V-36M22 -36V-14" className="thin" />
      <path d="M-86 -66V-73H36V-66M-56 -73V-66M-26 -73V-66M4 -73V-66" className="thin" />
      {/* Passengers and driver */}
      {[-72, -48, -24, 0, 30].map((x) => (
        <path
          key={x}
          d={`M${x - 6} -36Q${x - 6} -42 ${x} -42Q${x + 6} -42 ${x + 6} -36M${x - 4} -47a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`}
          className="thin"
        />
      ))}
      <path d="M90 -38h6v7h-6M94 -14h8v-5h-8M70 -42v-7l6 3" className="thin" />
      {[-60, 66].map((x) => (
        <g key={x} transform={`translate(${x} -11)`}>
          <circle r="12" style={{ fill: "var(--c-paper)" }} />
          <g className="spin" data-wheel>
            <circle r="7" className="thin" />
            <path d="M-7 0H7M0 -7V7" className="thin" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function Jeepney({ className }: { className?: string }) {
  return (
    <svg viewBox="-104 -78 210 82" aria-hidden="true" className={`art ${className ?? ""}`}>
      <JeepneyArt />
    </svg>
  );
}

/** A building on its patch of ground, for use inside a frame. */
export function Picture({
  className,
  tall = false,
  children,
}: {
  className: string;
  /** Upright frame: the building keeps its size and the sky grows. */
  tall?: boolean;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="-150 -205 300 240"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      className={cn("art overflow-visible [--sw:1.3]", className)}
    >
      <Wash c="art-lawn" t={0.3} d="M-400 0H400V40H-400Z" />
      <Ln d="M-400 0H400" dur={0.9} />
      <Cloud x={-72} y={tall ? -226 : -180} s={0.7} t={0.3} />
      <Cloud x={92} y={tall ? -200 : -168} s={0.55} t={0.5} />
      {children}
    </svg>
  );
}
