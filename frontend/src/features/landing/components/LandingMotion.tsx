"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Same query as the sideways street in globals.css. */
const SIDEWAYS =
  "(prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 38rem)";

/** Everything on the landing page that depends on scrolling. */
export function LandingMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const all = gsap.utils.toArray<HTMLElement>;
      const media = gsap.matchMedia();

      media.add(SIDEWAYS, () => {
        const street = root.current!.querySelector<HTMLElement>("[data-street]")!;
        const distance = () => street.scrollWidth - window.innerWidth;
        const day = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-day]",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        day
          .to(street, { x: () => -distance(), duration: 1 }, 0)
          .to("[data-day] [data-wheel]", { rotation: 2160, svgOrigin: "0 0", duration: 1 }, 0)
          .to("[data-day-jeep]", { x: () => window.innerWidth * 0.3, duration: 1 }, 0)
          .to("[data-day-progress]", { scaleX: 1, duration: 1 }, 0);
        // Suspension: a small bounce, independent of the scroll.
        gsap.to("[data-day-body]", {
          y: -2,
          duration: 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        // The first jeepney goes from work to home. Units are the drawing's own.
        const trip = () => (window.innerWidth < 768 ? 150 : 480);
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: "[data-hero]",
              start: "top top",
              end: "bottom 35%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .to("[data-hero-jeep]", { x: trip }, 0)
          .to("[data-hero-jeep] [data-wheel]", { rotation: () => trip() * 4.8, svgOrigin: "0 0" }, 0);

        const ride = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-ride]",
            start: "top 95%",
            end: "top 55%",
            scrub: 0.8,
          },
        });
        ride
          .fromTo("[data-ride-line]", { scaleX: 0 }, { scaleX: 1 }, 0)
          .fromTo(
            "[data-ride-jeep]",
            { x: () => -(root.current!.querySelector<HTMLElement>("[data-ride]")!.offsetWidth - 150) },
            { x: 0 },
            0,
          )
          .fromTo("[data-ride] [data-wheel]", { rotation: -1080, svgOrigin: "0 0" }, { rotation: 0, svgOrigin: "0 0" }, 0);
      });

      // Drawings start once they are on screen, whichever way they arrive.
      const seen = new IntersectionObserver(
        (entries) =>
          contextSafe!(() => {
            for (const { isIntersecting, target } of entries) {
              if (!isIntersecting) continue;
              target.setAttribute("data-seen", "");
              seen.unobserve(target);
            }
          })(),
        { threshold: 0.35 },
      );
      for (const sketch of all("[data-sketch]")) seen.observe(sketch);
      return () => seen.disconnect();
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
