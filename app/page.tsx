import Image from "next/image";
import type { ReactNode } from "react";
import EffectIsland from "./ui/court/EffectIsland";
import CourtSync from "./ui/court/CourtSync";
import Avatar from "../assets/avatar.jpg";
import { careerSpots, ledgerOrder, type CareerSpot } from "@/constants/career";
import { heatColor, legendHeats } from "@/lib/court/chart";

const spots = new Map(careerSpots.map((spot) => [spot.id, spot]));
const spot = (id: string): CareerSpot => spots.get(id)!;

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
    <a href={s.href ?? `#${s.id}`} {...(s.href !== null ? external(s.href) : {})} data-spot={s.id} className="court-chip-inline">
      {s.title}
    </a>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-y-2 sm:grid-cols-[7rem_1fr] sm:gap-x-6">
      <h2 className="font-hand text-[18px] leading-none text-[#e07a2e] sm:pt-2">{title}</h2>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}

/** One line per project; pointing at it shoots from its spot, clicking opens it. */
function SpotRow({ s }: { s: CareerSpot }) {
  const body = (
    <>
      <span className="min-w-0">
        <span className="text-[#1a1a1a]">{s.title}</span>
        <span className="text-[#9a968e]">, {s.role}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 font-hand text-[17px] leading-none text-[#a19c93]">
        <span className="hidden sm:inline">{s.spotName.toLowerCase()}</span>
        <Hex color={heatColor(s.heat)} />
      </span>
    </>
  );
  const className =
    "court-row -mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-2 text-[15px] leading-snug";
  return (
    <li className="border-b border-[#efece6] last:border-b-0">
      {s.href === null ? (
        <div data-spot={s.id} tabIndex={0} className={className}>
          {body}
        </div>
      ) : (
        <a data-spot={s.id} href={s.href} {...external(s.href)} className={className}>
          {body}
        </a>
      )}
    </li>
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
                building at Pogo
              </span>
            </button>
          </div>
        </div>
        <p className="font-hand text-[18px] text-[#a19c93]">new york</p>
      </header>

      <p className="mx-auto w-full max-w-3xl pt-8 text-[17px] leading-[1.7] text-[#3d3a35] sm:text-[19px]">
        I&apos;m a product engineer at <Chip id="pogo" />. Before that I co-founded <Chip id="fire" />, a crypto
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

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pt-14">
        {ledgerOrder.map(({ section, ids }) => (
          <Section key={section} title={section.toLowerCase()}>
            {ids.map((id) => (
              <SpotRow key={id} s={spot(id)} />
            ))}
          </Section>
        ))}
        <Section title="elsewhere">
          {elsewhere.map((link) => (
            <li key={link.label} className="border-b border-[#efece6] last:border-b-0">
              <a
                href={link.href}
                {...external(link.href)}
                className="court-row -mx-2 flex items-baseline gap-1 rounded-md px-2 py-2 text-[15px]"
              >
                <span className="text-[#1a1a1a]">{link.label}</span>
                <span className="text-[#9a968e]">, {link.detail}</span>
              </a>
            </li>
          ))}
        </Section>
      </div>

      <p className="pt-20 text-center font-hand text-[16px] text-[#b5b0a6]">
        the court is written with Effect UI, as an experiment.
      </p>
    </div>
  );
}
