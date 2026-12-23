import Image from "next/image";
import type { ReactNode } from "react";
import CourtIsland from "./ui/court/CourtIsland";
import CourtSync from "./ui/court/CourtSync";
import Avatar from "../assets/avatar.jpg";
import { careerSpots, ledgerOrder, type CareerSpot } from "@/constants/career";
import { heatColor, legendHeats } from "@/lib/court/chart";

const elsewhere = [
  { label: "X", detail: "@joshbreite", href: "https://x.com/joshbreite" },
  { label: "GitHub", detail: "jbreite", href: "https://github.com/jbreite" },
  { label: "Farcaster", detail: "joshbreite.eth", href: "https://warpcast.com/joshbreite.eth" },
  { label: "Substack", detail: "joshbreite", href: "https://joshbreite.substack.com/" },
  { label: "LinkedIn", detail: "Josh Breite", href: "https://www.linkedin.com/in/josh-breite-0ba696173/" },
  { label: "Email", detail: "joshbreite@gmail.com", href: "mailto:joshbreite@gmail.com" },
];

const spots = new Map(careerSpots.map((spot) => [spot.id, spot]));

/** A small flat hex, as in the chart. */
function Hex({ color, size = 10 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-5 -5 10 10" aria-hidden="true" className="shrink-0">
      <path d="M4.33,-2.5L4.33,2.5L0,5L-4.33,2.5L-4.33,-2.5L0,-5Z" fill={color} />
    </svg>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-y-2 sm:grid-cols-[6rem_1fr] sm:gap-x-4">
      <h2 className="text-[13px] text-[#a19c93] sm:pt-1.5">{title}</h2>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}

function SpotRow({ spot }: { spot: CareerSpot }) {
  const body = (
    <>
      <span className="min-w-0">
        <span className="text-[#1a1a1a]">{spot.title}</span>
        <span className="text-[#9a968e]">, {spot.role}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-[#a19c93]">
        <span className="hidden sm:inline">{spot.spotName}</span>
        <Hex color={heatColor(spot.heat)} />
      </span>
    </>
  );
  const className =
    "court-row -mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-[14px] leading-snug";
  return (
    <li>
      {spot.href === null ? (
        <div data-spot={spot.id} tabIndex={0} className={className}>
          {body}
        </div>
      ) : (
        <a
          data-spot={spot.id}
          href={spot.href}
          className={className}
          {...(spot.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {body}
        </a>
      )}
    </li>
  );
}

export default function Home() {
  return (
    <>
      <CourtSync />
      <header className="flex items-center justify-between border-b border-[#ebe8e2] pb-3">
        <div className="flex items-center gap-2.5">
          <Image src={Avatar} alt="" className="h-6 w-6 rounded-full" priority />
          <h1 className="text-[15px] text-[#1a1a1a]">Josh Breite</h1>
        </div>
        <p className="text-[13px] text-[#a19c93]">New York</p>
      </header>

      <p className="pt-6 text-[15px] leading-relaxed text-[#3d3a35]">
        I&apos;m a product engineer at Pogo, where I lead AI. Before that I
        co-founded Fire, a crypto security tool that was acquired. Here&apos;s
        all of it as a shot chart.
      </p>

      <figure className="-mx-2 pt-6 sm:-mx-10">
        <CourtIsland />
        <figcaption className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-2 pt-2 text-[12px] text-[#a19c93]">
          <span>Size is time spent. Color runs from cold</span>
          <span className="inline-flex items-center gap-0.5">
            {legendHeats.map((heat) => (
              <Hex key={heat} color={heatColor(heat)} size={9} />
            ))}
          </span>
          <span>to hot for how it went.</span>
        </figcaption>
      </figure>

      <div className="flex flex-col gap-8 pt-10">
        {ledgerOrder.map(({ section, ids }) => (
          <Section key={section} title={section}>
            {ids.map((id) => {
              const spot = spots.get(id);
              return spot === undefined ? null : <SpotRow key={id} spot={spot} />;
            })}
          </Section>
        ))}
        <Section title="Elsewhere">
          {elsewhere.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="court-row -mx-2 flex items-baseline gap-1 rounded-md px-2 py-1.5 text-[14px]"
                {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="text-[#1a1a1a]">{link.label}</span>
                <span className="text-[#9a968e]">, {link.detail}</span>
              </a>
            </li>
          ))}
        </Section>
      </div>
    </>
  );
}
