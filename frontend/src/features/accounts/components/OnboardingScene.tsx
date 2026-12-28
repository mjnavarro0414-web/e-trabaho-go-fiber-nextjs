"use client";

import { useT } from "@/lib/i18n/client";
import type { CSSProperties } from "react";

import { Hall, House, Ln, Picture, Store, Tree, Walker, Wash } from "@/components/art";
import { dayLabels, halves, slotOf } from "@/features/services/days";
import { DAYS } from "@/features/services/types";

import type { OrganizationType } from "../types";

/** What the person has filled in so far; the drawings are made from it. */
export type OnboardingAnswers = {
  name: string;
  organizationName: string;
  barangay: string;
  phone: string;
  headline: string;
  years: number;
  slots: string[];
};

export type OnboardingRoles = {
  hires: boolean;
  offers: boolean;
  organization: OrganizationType | null;
};

const at = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;
const fill = (color: string) => ({ fill: `var(--${color})` });
const ink: CSSProperties = { fill: "currentColor", stroke: "none" };
const frame = "absolute inset-y-0 left-[6%] h-full w-[88%]";

const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** Breaks text into at most two lines, since SVG text doesn't wrap. */
function twoLines(text: string, max: number) {
  const clean = text.trim();
  if (clean.length <= max) return [clean];
  const space = clean.lastIndexOf(" ", max);
  const cut = space > 0 ? space : max;
  return [clean.slice(0, cut), clip(clean.slice(cut).trim(), max)];
}

/* ── Step 1: a lot that becomes the place they need ───────────────────── */

export function RolesScene({ hires, offers, organization }: OnboardingRoles) {
  const scene =
    organization ??
    (hires && offers ? "both" : hires ? "hires" : offers ? "offers" : "empty");

  return (
    <Picture tall className={frame}>
      {/* A new key sketches the new place from its first line. */}
      <g key={scene}>
        {scene === "empty" ? <EmptyLot /> : null}
        {scene === "hires" ? <LeakyHouse /> : null}
        {scene === "offers" ? <ToolCart /> : null}
        {scene === "both" ? (
          <>
            <g transform="translate(-22 0)"><House roof="repair" /></g>
            <g transform="translate(-124 16) scale(.8)"><Walker shirt="art-roof" t={0.9} /></g>
          </>
        ) : null}
        {scene === "company" ? (
          <>
            <g transform="translate(-8 0)"><Store /></g>
            <g transform="translate(-122 16) scale(.8)"><Walker shirt="art-blue" envelope t={0.9} /></g>
            <g transform="translate(120 0)"><Tree t={0.4} /></g>
          </>
        ) : null}
        {scene === "lgu" ? (
          <>
            <Hall />
            <g transform="translate(-84 18) scale(.8)"><Walker shirt="art-roof" envelope t={0.9} /></g>
            <g transform="translate(88 18) scale(.8)"><Walker shirt="art-sun" envelope t={1.1} /></g>
          </>
        ) : null}
      </g>
    </Picture>
  );
}

/** Nothing picked yet: a staked-out plot where any of the others could go. */
function EmptyLot() {
  return (
    <g>
      <path
        d="M-70 0V-62M70 0V-62M-92 -62L-58 -116H58L92 -62ZM-46 0V-46H-20V0M16 -16V-46H54V-16Z"
        className="thin fade"
        strokeDasharray="4 5"
        strokeOpacity={0.5}
        style={at(0.4)}
      />
      <Ln t={0.3} d="M-104 4V-14M104 4V-14M-104 -10Q0 2 104 -10" thin />
      <g className="pop" style={at(0.9)}>
        <path d="M0 6V-30" />
        <path d="M-24 -66H24V-30H-24Z" style={fill("art-kraft")} />
        <text y="-39" textAnchor="middle" className="font-serif" style={{ ...ink, fontSize: 26 }}>
          ?
        </text>
      </g>
      <g transform="translate(-126 18) scale(.8)"><Walker shirt="art-blue" t={0.8} /></g>
    </g>
  );
}

function LeakyHouse() {
  return (
    <g>
      <g transform="translate(-18 0)"><House roof="leaking" /></g>
      {[-96, -62, -30, 2, 34, 66].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${-150 + (i % 2) * 12}l-3 9`}
          className="rain"
          stroke="var(--art-cloud)"
          style={{ animationDelay: `${i * -0.17}s` }}
        />
      ))}
      {/* The note asking for help. */}
      <g className="pop" style={at(1.2)}>
        <path d="M112 6V-34" />
        <path d="M86 -78H138V-34H86Z" style={fill("c-paper")} />
        <text x="112" y="-61" textAnchor="middle" className="font-mono" style={{ ...ink, fontSize: 9, letterSpacing: 1 }}>
          HELP
        </text>
        <text x="112" y="-49" textAnchor="middle" className="font-mono" style={{ ...ink, fontSize: 9, letterSpacing: 1 }}>
          NEEDED
        </text>
        <circle cx="112" cy="-76" r="2.6" className="thin" style={fill("art-pin")} />
      </g>
    </g>
  );
}

/** A client's home: a leak while they wait, repairs once someone is booked. */
export function HomeScene({ state }: { state: "waiting" | "booked" | "calm" }) {
  return (
    <Picture tall className={frame}>
      <g key={state}>
        {state === "waiting" ? <LeakyHouse /> : null}
        {state === "booked" ? (
          <>
            <g transform="translate(-22 0)"><House roof="repair" /></g>
            <g transform="translate(-124 16) scale(.8)"><Walker shirt="art-roof" t={0.9} /></g>
          </>
        ) : null}
        {state === "calm" ? (
          <>
            <g transform="translate(-22 0)"><House roof="fixed" /></g>
            <g transform="translate(108 0)"><Tree t={0.4} /></g>
          </>
        ) : null}
      </g>
    </Picture>
  );
}

/** A pushcart hung with tools, and the person whose trade it is. */
function ToolCart() {
  return (
    <g transform="translate(-14 0)">
      <Wash t={0.7} c="art-kraft" d="M-78 -50H46V-20H-78Z" />
      <Wash t={0.8} c="art-sun" d={`M-88 -128H56V-112${"a12 9 0 0 1 -24 0".repeat(6)}Z`} />
      <Ln d="M-78 -50H46V-20H-78ZM46 -44L74 -56M-70 -50V-108M38 -50V-108" dur={1.1} />
      <Ln t={0.3} d={`M56 -112V-128H-88V-112M56 -112${"a12 9 0 0 1 -24 0".repeat(6)}`} dur={1.2} />
      <Ln t={0.6} d="M-64 -128V-112M-40 -128V-112M-16 -128V-112M8 -128V-112M32 -128V-112M-78 -35H46" thin />
      {[-48, 18].map((x) => (
        <g key={x} transform={`translate(${x} -13)`} className="fade" style={at(0.8)}>
          <circle r="14" style={fill("c-paper")} />
          <path d="M-14 0H14M0 -14V14M-10 -10L10 10M10 -10L-10 10" className="thin" />
          <circle r="3" style={fill("c-paper")} />
        </g>
      ))}
      {/* Saw, hammer and brush hanging from the canopy. */}
      <g className="pop" style={at(1)}>
        <path d="M-56 -103v8M-62 -95h12v9h-12zM-60 -86l3 28l7 -28" className="thin" style={fill("c-paper")} />
      </g>
      <g className="pop" style={at(1.15)}>
        <path d="M-16 -103v36M-25 -67h18v-8h-18z" style={fill("art-blue")} />
      </g>
      <g className="pop" style={at(1.3)}>
        <path d="M18 -103v20M11 -83h14v6h-14zM12 -77v13h12v-13" style={fill("art-roof")} />
      </g>
      <g transform="translate(96 10)">
        <Walker shirt="art-blue" t={0.7} />
        <g className="pop" style={at(1.4)}>
          <path d="M-9 -68Q-9 -78 0 -78Q9 -78 9 -68ZM-12 -68H12" style={fill("art-sun")} />
        </g>
      </g>
    </g>
  );
}

/* ── Step 2: their card, written as they type ─────────────────────────── */

export function DetailsScene({
  answers,
  roles,
}: {
  answers: OnboardingAnswers;
  roles: OnboardingRoles;
}) {
  const { organization, offers, hires } = roles;
  const t = useT();
  const name = answers.name.trim();
  const lines = twoLines(name, 14);
  const digits = answers.phone.replace(/\D/g, "").length;
  const role = organization
    ? clip(answers.organizationName.trim() || (organization === "lgu" ? t("LGU office") : t("Company")), 26)
    : [hires && t("Client"), offers && t("Service provider")].filter(Boolean).join(" + ");

  return (
    <svg
      viewBox="-150 -205 300 240"
      aria-hidden="true"
      className={`art overflow-visible [--sw:1.3] ${frame}`}
    >
      <Wash t={0.2} c="art-lawn" d="M-400 -30Q-200 -90 0 -40T400 -60V500H-400Z" />
      <g className="sway">
        {/* The lanyard runs up out of the frame. */}
        <Wash t={0.2} c="art-pin" d="M-46 -500L-7 -172H-1L-38 -500ZM46 -500L7 -172H1L38 -500Z" />
        <Ln d="M-46 -500L-7 -172H-1L-38 -500M46 -500L7 -172H1L38 -500" thin />
        <g className="fade" style={at(0.2)}>
          <path d="M-122 -156q0 -8 8 -8H114q8 0 8 8V-8q0 8 -8 8H-114q-8 0 -8 -8Z" style={fill("c-paper")} />
          <path d="M-122 -132V-156q0 -8 8 -8H114q8 0 8 8V-132Z" style={fill("art-sun")} />
          <path d="M-14 -157H14V-151H-14Z" className="thin" style={fill("c-paper")} />
          <path d="M-7 -173H7V-154H-7Z" className="thin" style={fill("art-cloud")} />
          <text x="-110" y="-141" className="font-mono" style={{ ...ink, fontSize: 9, letterSpacing: 1.6 }}>
            E-TRABAHO
          </text>
        </g>

        {/* Portrait: an outline until there is a name to go with it. */}
        <path d="M-108 -118H-42V-40H-108Z" style={fill("art-blue")} className="fade" />
        {name ? (
          <g className="pop" style={at(0)}>
            <path d="M-102 -40Q-102 -64 -84 -66H-66Q-48 -64 -48 -40Z" style={fill("art-roof")} />
            <path d="M-80 -74V-65Q-75 -60 -70 -65V-74" style={fill("art-skin")} />
            <circle cx="-75" cy="-84" r="13" style={fill("art-skin")} />
            <path d="M-79 -80q4 4 8 0M-80 -87h.5M-70 -87h.5" />
            {offers ? (
              <path d="M-89 -90Q-88 -103 -75 -103Q-62 -103 -61 -90ZM-92 -90H-58" style={fill("art-sun")} />
            ) : (
              <path d="M-88 -85Q-90 -101 -75 -101Q-60 -101 -62 -85Q-66 -93 -75 -93Q-84 -93 -88 -85Z" style={fill("art-hair")} />
            )}
          </g>
        ) : (
          <path
            d="M-102 -40Q-102 -64 -84 -66H-66Q-48 -64 -48 -40M-88 -84a13 13 0 1 0 26 0a13 13 0 1 0 -26 0"
            className="thin"
            strokeDasharray="3 4"
            strokeOpacity={0.6}
          />
        )}

        {name ? (
          <text x="-28" y={lines.length > 1 ? -108 : -98} className="font-serif" style={{ ...ink, fontSize: 18 }}>
            {lines.map((line, i) => (
              <tspan key={i} x="-28" dy={i ? 19 : 0}>
                {line}
              </tspan>
            ))}
          </text>
        ) : (
          <path d="M-28 -98H84" className="thin" strokeDasharray="3 4" strokeOpacity={0.6} />
        )}

        <path d="M-23 -62q-5 -6 -5 -9a5 5 0 0 1 10 0q0 3 -5 9Z" className="thin" style={fill("art-pin")} />
        {answers.barangay.trim() ? (
          <text x="-12" y="-64" style={{ ...ink, fontSize: 10 }}>
            {clip(answers.barangay.trim(), 24)}
          </text>
        ) : (
          <path d="M-12 -66H70" className="thin" strokeDasharray="3 4" strokeOpacity={0.6} />
        )}

        {/* The number is locked: a dot for each digit, never the digit. */}
        <path d="M-28 -48h10v8h-10zM-26 -48v-3a3 3 0 0 1 6 0v3" className="thin" style={fill("art-sun")} />
        {Array.from({ length: 11 }, (_, i) => (
          <circle
            key={i}
            cx={-9 + i * 8 + (i > 3 ? 4 : 0) + (i > 6 ? 4 : 0)}
            cy="-44"
            r="2.4"
            className="thin shift"
            style={{ fill: i < digits ? "currentColor" : "var(--c-paper)" }}
          />
        ))}

        <path d="M-108 -28H108" className="thin" />
        <text x="-108" y="-12" className="font-mono" style={{ ...ink, fontSize: 8, letterSpacing: 0.6 }}>
          {role.toUpperCase()}
        </text>
        {organization ? (
          <g transform="translate(76 -20) rotate(-8)">
            <g className="pop" style={{ ...at(0.8), stroke: "var(--art-pin)" }}>
              <path d="M-38 -11H38V11H-38Z" style={fill("c-paper")} />
              <text y="3" textAnchor="middle" className="font-mono" style={{ fill: "var(--art-pin)", stroke: "none", fontSize: 8, letterSpacing: 0.6 }}>
                FOR APPROVAL
              </text>
            </g>
          </g>
        ) : null}
      </g>
    </svg>
  );
}

/* ── Step 3: their week as a building, one window per free time ───────── */

export function WorkScene({ answers }: { answers: OnboardingAnswers }) {
  const t = useT();
  const open = new Set(answers.slots);
  const clients = open.size === 0 ? 0 : open.size < 5 ? 1 : open.size < 9 ? 2 : 3;
  // The tree grows with experience and is full-grown at thirty years.
  const growth = 0.35 + Math.min(Math.max(answers.years, 0), 30) / 30;

  return (
    <Picture tall className={frame}>
      <g transform="translate(132 0)">
        <g className="shift" style={{ transform: `scale(${growth})` }}><Tree t={0.6} /></g>
      </g>
      <g transform="translate(-16 0)">
        <Wash t={0.4} c="art-wall" d="M-104 0V-184H104V0Z" />
        <Ln d="M-104 0V-184M104 0V-184M-110 -184H110V-192H-110Z" dur={1.2} />
        <Ln t={0.4} d="M-104 -92H104" thin />

        {DAYS.map((day, i) => {
          const x = -84 + i * 28;
          return (
            <g key={day}>
              <text x={x} y="-172" textAnchor="middle" className="fade font-mono" style={{ ...ink, ...at(0.7), fontSize: 7 }}>
                {t(dayLabels[day].short)}
              </text>
              {halves.map(({ key }, row) => (
                <Shutters
                  key={key}
                  x={x}
                  y={-166 + row * 36}
                  open={open.has(slotOf(day, key))}
                  light={key === "am" ? "art-sun" : "art-blue"}
                />
              ))}
            </g>
          );
        })}

        {/* The shop below, under their own sign. */}
        <g className="fade" style={at(0.7)}>
          <path d="M-98 -88H98V-68H-98Z" style={fill("c-paper")} />
          <text y="-75" textAnchor="middle" className="font-mono" style={{ ...ink, fontSize: 8.5, opacity: answers.headline.trim() ? 1 : 0.45 }}>
            {clip(answers.headline.trim() || t("Your work here"), 34)}
          </text>
          <path d={`M-98 -68H98L104 -54${"a13 7 0 0 1 -26 0".repeat(8)}Z`} style={fill("art-roof")} />
          <path d="M-70 -68L-74 -54M-42 -68L-45 -54M-14 -68L-15 -54M14 -68L15 -54M42 -68L45 -54M70 -68L74 -54" className="thin" />
          <path d="M-84 -10V-38H14V-10Z" style={fill(open.size ? "art-sun" : "art-blue")} className="shift" />
          <path d="M-35 -38V-10M-76 -10v-8h12v8M-58 -10v-13h7v13M-14 -10v-9h14v9" className="thin" />
          <path d="M40 0V-40H74V0" style={fill("art-kraft")} />
          <path d="M67 -19h.5" />
        </g>
      </g>

      {/* The more windows are open, the more clients come by. */}
      {[
        { x: -98, shirt: "art-blue" },
        { x: -66, shirt: "art-leaf" },
        { x: 88, shirt: "art-pin" },
      ]
        .slice(0, clients)
        .map(({ x, shirt }) => (
          <g key={x} transform={`translate(${x} 20) scale(.78)`}><Walker shirt={shirt} t={0} /></g>
        ))}
    </Picture>
  );
}

function Shutters({ x, y, open, light }: { x: number; y: number; open: boolean; light: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="fade" style={at(0.6)}>
        <path d="M-7.5 0H7.5V26H-7.5Z" className="thin shift" style={fill(open ? light : "c-paper")} />
        {open ? (
          <g className="pop" style={at(0)}>
            <path d="M-7.5 0L-12.5 2V28L-7.5 26ZM7.5 0L12.5 2V28L7.5 26Z" className="thin" style={fill("art-leaf")} />
            <path d="M0 0V26M-7.5 13H7.5" className="thin" />
          </g>
        ) : (
          <path d="M0 0V26M-5 5H-2.5M-5 10H-2.5M-5 15H-2.5M-5 20H-2.5M2.5 5H5M2.5 10H5M2.5 15H5M2.5 20H5" className="thin" strokeOpacity={0.6} />
        )}
        <path d="M-9.5 28.5H9.5" className="thin" />
      </g>
    </g>
  );
}
