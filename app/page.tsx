import Image from "next/image";
import type { ReactNode } from "react";
import EffectIsland, { type IslandName } from "./ui/court/EffectIsland";
import CourtSync from "./ui/court/CourtSync";
import Avatar from "../assets/avatar.jpg";
import { careerSpots, type CareerSpot } from "@/constants/career";
import { heatColor, legendHeats } from "@/lib/court/chart";

const spots = new Map(careerSpots.map((spot) => [spot.id, spot]));
const spot = (id: string): CareerSpot => spots.get(id)!;

/** Projects that get a section with a toy, in order, with the one sentence beside each. */
const sections: ReadonlyArray<{ readonly id: IslandName & string; readonly sentence: ReactNode }> = [
  {
    id: "fire",
    sentence:
      "A crypto security tool I co-founded. It simulated a transaction before you signed it, so you saw what would happen first. 60k+ users, $750M+ protected, acquired by Kerberus.",
  },
  {
    id: "bashkit",
    sentence: "An open-source SDK that gives AI agents a sandboxed bash to work in.",
  },
  {
    id: "herd",
    sentence:
      "Your whole health record on one timeline, with a chat that answers from it. In development for iOS.",
  },
  {
    id: "bsquared",
    sentence:
      "Onchain sports betting on iOS and in Farcaster. A smart wallet pays in USDC, so there's no gas.",
  },
  {
    id: "iceberg",
    sentence: "Cross-chain token trading with USDC, like a debit card on Coinbase, but onchain.",
  },
];

const also = ["pogo", "jzbui", "atomic", "northwestern"];

const elsewhere = [
  { label: "X", detail: "@joshbreite", href: "https://x.com/joshbreite" },
  { label: "GitHub", detail: "jbreite", href: "https://github.com/jbreite" },
  { label: "Farcaster", detail: "joshbreite.eth", href: "https://warpcast.com/joshbreite.eth" },
  { label: "Substack", detail: "joshbreite", href: "https://joshbreite.substack.com/" },
  { label: "LinkedIn", detail: "Josh Breite", href: "https://www.linkedin.com/in/josh-breite-0ba696173/" },
  { label: "Email", detail: "joshbreite@gmail.com", href: "mailto:joshbreite@gmail.com" },
];

const external = (href: string) =>
  href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

/** A small flat hex, as in the chart. */
function Hex({ color, size = 10 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-5 -5 10 10" aria-hidden="true" className="inline-block shrink-0">
      <path d="M4.33,-2.5L4.33,2.5L0,5L-4.33,2.5L-4.33,-2.5L0,-5Z" fill={color} />
    </svg>
  );
}

/** A name in a sentence that lights its cluster on the court. */
function Chip({ id }: { id: string }) {
  const s = spot(id);
  return (
    <a href={`#${s.id}`} data-spot={s.id} className="court-chip-inline">
      {s.title}
    </a>
  );
}

function SpotLabel({ s }: { s: CareerSpot }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-hand text-[17px] leading-none text-[#e07a2e]">
      <Hex color={heatColor(s.heat)} size={11} />
      {s.spotName.toLowerCase()}
    </span>
  );
}

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col">
      <CourtSync />

      <header className="mx-auto flex w-full max-w-3xl items-center justify-between border-b border-[#ebe8e2] pb-3">
        <div className="flex items-center gap-2.5">
          <Image src={Avatar} alt="" className="h-7 w-7 rounded-full" priority />
          <div className="flex flex-col leading-tight">
            <h1 className="text-[15px] text-[#1a1a1a]">Josh Breite</h1>
            <button type="button" className="swap-title group relative h-[16px] overflow-hidden text-left text-[13px] text-[#a19c93]">
              <span className="block transition-transform duration-300 group-hover:-translate-y-full group-focus:-translate-y-full">
                product engineer
              </span>
              <span className="block transition-transform duration-300 group-hover:-translate-y-full group-focus:-translate-y-full">
                leads AI at Pogo
              </span>
            </button>
          </div>
        </div>
        <p className="font-hand text-[18px] text-[#a19c93]">new york</p>
      </header>

      <p className="mx-auto w-full max-w-3xl pt-8 text-[17px] leading-[1.7] text-[#3d3a35] sm:text-[19px]">
        I lead AI at <Chip id="pogo" />. Before that I co-founded <Chip id="fire" />, a crypto
        security tool that was acquired. On the side I build <Chip id="bashkit" /> and{" "}
        <Chip id="jzbui" />. Here&apos;s all of it as a shot chart.
      </p>

      <figure className="mx-auto w-full max-w-3xl pt-6">
        <EffectIsland name="court" className="aspect-[50/36]" />
        <figcaption className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 pt-3 font-hand text-[16px] text-[#8a857c]">
          <span>bigger means more time. cold</span>
          <span className="inline-flex items-center gap-0.5">
            {legendHeats.map((heat) => (
              <Hex key={heat} color={heatColor(heat)} size={10} />
            ))}
          </span>
          <span>hot means it went well.</span>
        </figcaption>
      </figure>

      <div className="flex flex-col gap-16 pt-16 sm:gap-24 sm:pt-24">
        {sections.map(({ id, sentence }) => {
          const s = spot(id);
          return (
            <section
              key={id}
              id={id}
              className="grid scroll-mt-8 grid-cols-1 gap-5 md:grid-cols-[15rem_1fr] md:gap-10"
            >
              <div className="flex flex-col gap-2">
                <SpotLabel s={s} />
                <h2 data-spot={s.id} className="court-name w-fit text-[15px] font-medium uppercase tracking-[0.14em] text-[#1a1a1a]">
                  {s.title}
                </h2>
                <p className="text-[14px] leading-relaxed text-[#6b665e]">{sentence}</p>
                {s.href !== null && (
                  <a href={s.href} {...external(s.href)} className="w-fit pt-1 text-[13px] text-[#e07a2e] hover:underline">
                    more on {s.title} {s.external ? "↗" : "→"}
                  </a>
                )}
              </div>
              <EffectIsland name={id} className="min-h-[220px]" />
            </section>
          );
        })}

        <section className="grid grid-cols-1 gap-5 md:grid-cols-[15rem_1fr] md:gap-10">
          <h2 className="font-hand text-[17px] leading-none text-[#e07a2e]">also on the court</h2>
          <ul className="flex flex-col">
            {also.map((id) => {
              const s = spot(id);
              const row = (
                <>
                  <span className="min-w-0">
                    <span className="text-[#1a1a1a]">{s.title}</span>
                    <span className="text-[#9a968e]">, {s.role}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 font-hand text-[16px] text-[#a19c93]">
                    <span className="hidden sm:inline">{s.spotName.toLowerCase()}</span>
                    <Hex color={heatColor(s.heat)} />
                  </span>
                </>
              );
              const className =
                "court-row -mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-2 text-[14px] leading-snug";
              return (
                <li key={id} className="border-b border-[#efece6] last:border-b-0">
                  {s.href === null ? (
                    <div data-spot={s.id} tabIndex={0} className={className}>
                      {row}
                    </div>
                  ) : (
                    <a data-spot={s.id} href={s.href} {...external(s.href)} className={className}>
                      {row}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-[15rem_1fr] md:gap-10">
          <h2 className="font-hand text-[17px] leading-none text-[#e07a2e]">elsewhere</h2>
          <ul className="flex flex-row flex-wrap gap-x-5 gap-y-2 text-[14px]">
            {elsewhere.map((link) => (
              <li key={link.label}>
                <a href={link.href} {...external(link.href)} className="group">
                  <span className="text-[#1a1a1a] group-hover:text-[#e07a2e]">{link.label}</span>
                  <span className="text-[#9a968e]">, {link.detail}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="pt-20 text-center font-hand text-[16px] text-[#b5b0a6]">
        the court and the toys are written with Effect UI, as an experiment.
      </p>
    </div>
  );
}
