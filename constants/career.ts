/**
 * Career "shot chart" data for /court.
 *
 * The court is Josh's career: each spot is an area he has worked in, and each
 * spot gets shots that turn into hexes. Facts (titles, blurbs, links) come from
 * what is already on the site.
 *
 * PLACEHOLDER: `volume` (how many shots, standing in for time or output) and
 * `heat` (-1 cold to +1 hot, standing in for how well it went) are rough
 * values made up for the prototype. Josh should set the real ones.
 */
export type CareerSpot = {
  readonly id: string;
  readonly title: string;
  readonly zone: string;
  readonly blurb: string;
  readonly href: string | null;
  readonly external: boolean;
  /** Court position in feet: x from the center line (-25..25), y from the baseline. */
  readonly x: number;
  readonly y: number;
  /** How far the shots spread around the spot, in feet. */
  readonly spread: number;
  /** PLACEHOLDER: number of shots. */
  readonly volume: number;
  /** PLACEHOLDER: -1 (cold) to 1 (hot). */
  readonly heat: number;
};

export const careerSpots: ReadonlyArray<CareerSpot> = [
  {
    id: "fire",
    title: "Fire",
    zone: "Left corner three · crypto security",
    blurb:
      "Co-founded a crypto security tool that protected $750M+ for 60k+ users. Acquired by Kerberus.",
    href: "/project/fire",
    external: false,
    x: -22,
    y: 5,
    spread: 2.4,
    volume: 34, // PLACEHOLDER
    heat: 0.95, // PLACEHOLDER (acquired: the hot corner)
  },
  {
    id: "iceberg",
    title: "Iceberg",
    zone: "Left wing three · onchain consumer",
    blurb:
      "Cross-chain token trading with USDC, like a debit card on Coinbase, but onchain.",
    href: "/project/iceberg",
    external: false,
    x: -17,
    y: 23,
    spread: 2.8,
    volume: 20, // PLACEHOLDER
    heat: 0.15, // PLACEHOLDER
  },
  {
    id: "atomic",
    title: "Atomic",
    zone: "Top of the key three · crypto products",
    blurb:
      "Started as an intern, then product manager in residence, working on many kinds of crypto products.",
    href: "https://atomic.vc/",
    external: true,
    x: 0,
    y: 31,
    spread: 3,
    volume: 24, // PLACEHOLDER
    heat: 0.35, // PLACEHOLDER
  },
  {
    id: "bsquared",
    title: "Bsquared",
    zone: "Right wing three · sports betting",
    blurb:
      "Onchain sports betting on Overtime Markets, on iOS and as a Farcaster Frame.",
    href: "/project/bsquared",
    external: false,
    x: 17,
    y: 23,
    spread: 2.6,
    volume: 16, // PLACEHOLDER
    heat: -0.25, // PLACEHOLDER
  },
  {
    id: "herd",
    title: "Herd",
    zone: "Right corner three · health",
    blurb:
      "A new way to take control of your health and get to a diagnosis quicker. In development.",
    href: "/project/herd",
    external: false,
    x: 22,
    y: 5,
    spread: 2.4,
    volume: 18, // PLACEHOLDER
    heat: -0.05, // PLACEHOLDER
  },
  {
    id: "pogo",
    title: "Pogo",
    zone: "At the rim · AI",
    blurb: "Product engineer at Pogo, where I lead AI. Started there as an intern.",
    href: "https://www.joinpogo.com/",
    external: true,
    x: 0,
    y: 6.5,
    spread: 2.6,
    volume: 40, // PLACEHOLDER
    heat: 0.6, // PLACEHOLDER
  },
  {
    id: "bashkit",
    title: "Bashkit",
    zone: "Left elbow · agent tooling",
    blurb: "Open-source SDK for sandboxed bash and agent tool primitives.",
    href: "https://bashkit.dev",
    external: true,
    x: -9,
    y: 16,
    spread: 2,
    volume: 14, // PLACEHOLDER
    heat: 0.5, // PLACEHOLDER
  },
  {
    id: "jzbui",
    title: "JZB UI",
    zone: "Right elbow · UI",
    blurb: "My own React component library.",
    href: "https://jzbui.com",
    external: true,
    x: 9,
    y: 16,
    spread: 2,
    volume: 11, // PLACEHOLDER
    heat: 0.3, // PLACEHOLDER
  },
  {
    id: "northwestern",
    title: "Northwestern",
    zone: "Free throw line · fundamentals",
    blurb:
      "Learning and Organizational Change major with a Computer Science minor.",
    href: null,
    external: false,
    x: 0,
    y: 19,
    spread: 1.4,
    volume: 9, // PLACEHOLDER
    heat: 0.1, // PLACEHOLDER
  },
];
