import Link from "next/link";

import { Eyebrow } from "@/components/site/Eyebrow";
import { say } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";

import { Cloud, Hall, House, Jeepney, Ln, Palm, Store, Tree, Walker, Wash } from "@/components/art";

const stops = [
  {
    time: "6:00 AM",
    title: say("The roof leaked all night."),
    text: say("Aling Nena posts that she needs a carpenter. Mang Tonyo has posted that he fixes roofs. They agree on the price and schedule between themselves."),
    link: [say("Local services"), routes.jobs],
    art: <RainyHouse />,
  },
  {
    time: "10:00 AM",
    title: say("The hardware store is hiring."),
    text: say("Nena's child Jo applies to be a cashier online, and follows the application from an account: sent, in review, interview."),
    link: [say("Company jobs are coming later"), null],
    art: <HiringStore />,
  },
  {
    time: "2:00 PM",
    title: say("There is an opening at the munisipyo."),
    text: say("The post lists which documents to bring, where to submit them and the deadline. Their neighbor Ramil fills an envelope and goes in person."),
    link: [say("LGU jobs are coming later"), null],
    art: <TownHall />,
  },
  {
    time: "6:00 PM",
    title: say("The roof holds."),
    text: say("Jo has an interview, Ramil's envelope is in, and it can rain all it wants. Tomorrow the board has new posts."),
    link: [say("All posts"), routes.jobs],
    art: <Evening />,
  },
] as const;

/**
 * One example day, told as four stops on a street. On wide screens the street
 * slides sideways past a jeepney; elsewhere the stops are a list.
 */
export async function DaySection() {
  const t = await getT();
  return (
    <section
      id="one-day"
      aria-labelledby="one-day-title"
      data-day
      className="day-track border-y border-line"
    >
      <div className="day-stage">
        <div className="mx-auto flex w-full max-w-[80rem] flex-wrap items-center justify-between gap-x-10 gap-y-3 px-6 md:px-10">
          <Eyebrow as="h2" id="one-day-title">
            {t("One day in town")}
          </Eyebrow>
          <p className="text-sm text-ink-muted">
            {t("An example day. The people are made up.")}
          </p>
        </div>

        <ol
          data-street
          className="day-street"
        >
          {stops.map(({ time, title, text, link: [label, href], art }) => (
            <li key={time} data-sketch className="day-stop flex min-w-0 flex-col">
              <div className="max-w-xl pr-6">
                <p className="label text-ink-muted">{time}</p>
                <h3 className="display mt-3 text-[clamp(2rem,3.6vw,3.25rem)]">
                  {t(title)}
                </h3>
                <p className="mt-4 max-w-md leading-relaxed text-ink-muted">
                  {t(text)}
                </p>
                {href ? (
                  <Link
                    href={href}
                    className="mt-4 inline-block border-b border-ink/35 py-1 font-mono text-xs font-medium tracking-[0.08em] uppercase transition-colors hover:border-ink"
                  >
                    {t(label)} <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <p className="label mt-4 py-1 text-ink-muted">{t(label)}</p>
                )}
              </div>
              <div className="day-ground relative mt-auto pt-10">
                {art}
              </div>
            </li>
          ))}
        </ol>

        <div className="day-road relative border-t-2 border-ink bg-[var(--art-road)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-px bg-[repeating-linear-gradient(90deg,var(--c-ink-subtle)_0_1.5rem,transparent_1.5rem_3.5rem)] opacity-60"
          />
          <div data-day-jeep className="absolute bottom-6 left-[6vw] w-72">
            <div data-day-body>
              <Jeepney className="w-full overflow-visible" />
            </div>
          </div>
          <div
            data-day-progress
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-ink"
          />
        </div>
      </div>
    </section>
  );
}

/** Street-level picture: y = 0 is the ground, at the very bottom. */
function Street({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="-240 -210 560 210"
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
      className="art day-picture block"
    >
      {children}
    </svg>
  );
}

const rain = Array.from({ length: 26 }, (_, i) => ({
  x: -190 + ((i * 83) % 330),
  y: -168 + ((i * 47) % 60),
}));

function RainyHouse() {
  return (
    <Street>
      <Cloud x={-110} y={-186} s={1.3} />
      <Cloud x={20} y={-192} s={1.5} t={0.3} />
      <g transform="translate(-190 0)"><Palm h={120} t={0.6} /></g>
      <g transform="translate(-50 0) scale(1.1)"><House roof="leaking" t={0.3} /></g>
      <g transform="translate(140 0)"><Tree t={0.9} /></g>
      <g className="fade" style={{ stroke: "var(--art-cloud)" }}>
        {rain.map(({ x, y }, i) => (
          <path
            key={i}
            d={`M${x} ${y}l-3 11`}
            className="rain thin"
            style={{ animationDelay: `${(i % 9) * -0.1}s` }}
          />
        ))}
      </g>
    </Street>
  );
}

function HiringStore() {
  return (
    <Street>
      <Cloud x={130} y={-170} />
      <g transform="translate(-122 0) scale(1.25)"><Store t={0.2} /></g>
      <g transform="translate(66 0)"><Palm h={140} t={0.7} /></g>
      <g transform="translate(172 0) scale(1.2)"><Tree t={0.9} /></g>
      {/* Jo, reading the notice in the window */}
      <g transform="translate(12 0)"><Walker shirt="art-sun" t={1.2} /></g>
    </Street>
  );
}

function TownHall() {
  return (
    <Street>
      <Cloud x={-190} y={-160} />
      <Cloud x={150} y={-178} s={0.8} t={0.3} />
      <g transform="translate(-90 0) scale(1.12)"><Hall t={0.1} /></g>
      <g transform="translate(200 0)"><Palm h={118} t={0.9} /></g>
      {/* Ramil, with the envelope */}
      <g transform="translate(112 0)"><Walker shirt="art-blue" envelope t={1.3} /></g>
    </Street>
  );
}

function Evening() {
  return (
    <Street>
      <Wash c="art-sun" t={0.4} d="M118 -172a24 24 0 1 0 22 34a26 26 0 0 1 -22 -34Z" />
      <Ln t={0.2} thin d="M118 -172a24 24 0 1 0 22 34a26 26 0 0 1 -22 -34Z" />
      <path
        className="thin fade"
        d="M-150 -176v6M-153 -173h6M30 -186v6M27 -183h6M180 -120v6M177 -117h6M70 -140v4M68 -138h4"
      />
      <g transform="translate(-190 0)"><Palm h={120} t={0.5} /></g>
      <g transform="translate(-50 0) scale(1.1)"><House roof="fixed" t={0.2} /></g>
      <g transform="translate(70 0)"><Walker shirt="art-roof" t={1} /></g>
      <g transform="translate(96 0)"><Walker shirt="art-sun" t={1.1} /></g>
      <g transform="translate(190 0)"><Tree t={0.9} /></g>
    </Street>
  );
}
