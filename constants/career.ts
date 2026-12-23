/**
 * The career shot chart on the home page.
 *
 * The court is Josh's career: each spot is an area he has worked in, and its
 * hexes cluster around it like shots in a Kirk Goldsberry chart. Titles,
 * stats, blurbs and links come from what is already on the site.
 *
 * PLACEHOLDER: `volume` (how big the cluster is, standing in for time or
 * output) and `heat` (-1 cold to +1 hot, standing in for how well it went)
 * are rough values made up for the prototype. Josh should set the real ones.
 */
export type CareerSpot = {
  readonly id: string;
  readonly title: string;
  /** A short line under the title on the chart. */
  readonly stat: string;
  /** Which list the spot sits in under the chart. */
  readonly section: "Work" | "Projects" | "School";
  /** The line beside the name in that list. */
  readonly role: string;
  /** The spot's place on the court, short. */
  readonly spotName: string;
  readonly zone: string;
  readonly blurb: string;
  readonly href: string | null;
  readonly external: boolean;
  /** Center of the cluster in feet: x from the middle of the court (-25..25), y from the baseline. */
  readonly x: number;
  readonly y: number;
  /** How far the cluster spreads around its center, in feet. */
  readonly spread: number;
  /** Where the label sits, in feet, and which side of the label that point is. */
  readonly label: { readonly x: number; readonly y: number; readonly align: "left" | "center" | "right" };
  /** PLACEHOLDER: how much time or output, relative to the other spots. */
  readonly volume: number;
  /** PLACEHOLDER: -1 (cold) to 1 (hot). */
  readonly heat: number;
};

export const careerSpots: ReadonlyArray<CareerSpot> = [
  {
    id: "fire",
    title: "Fire",
    stat: "60k+ users · acquired",
    section: "Work",
    role: "Co-founder, acquired by Kerberus",
    spotName: "Left corner",
    zone: "Left corner three · crypto security",
    blurb:
      "Co-founded a crypto security tool that protected $750M+ for 60k+ users. Acquired by Kerberus.",
    href: "/project/fire",
    external: false,
    x: -22,
    y: 5,
    spread: 2.4,
    label: { x: -24.8, y: 16.4, align: "left" },
    volume: 34, // PLACEHOLDER
    heat: 0.95, // PLACEHOLDER (acquired: the hot corner)
  },
  {
    id: "iceberg",
    title: "Iceberg",
    stat: "Onchain trading",
    section: "Projects",
    role: "onchain trading with USDC",
    spotName: "Left wing",
    zone: "Left wing three · onchain consumer",
    blurb:
      "Cross-chain token trading with USDC, like a debit card on Coinbase, but onchain.",
    href: "/project/iceberg",
    external: false,
    x: -17,
    y: 23,
    spread: 2.8,
    label: { x: -24.8, y: 35, align: "left" },
    volume: 20, // PLACEHOLDER
    heat: 0.15, // PLACEHOLDER
  },
  {
    id: "atomic",
    title: "Atomic",
    stat: "PM in residence",
    section: "Work",
    role: "Product manager in residence",
    spotName: "Top of the key",
    zone: "Top of the key three · crypto products",
    blurb:
      "Started as an intern, then product manager in residence, working on many kinds of crypto products.",
    href: "https://atomic.vc/",
    external: true,
    x: 0,
    y: 28.5,
    spread: 3.2,
    label: { x: 0, y: 35, align: "center" },
    volume: 24, // PLACEHOLDER
    heat: 0.35, // PLACEHOLDER
  },
  {
    id: "bsquared",
    title: "Bsquared",
    stat: "Onchain sports betting",
    section: "Projects",
    role: "onchain sports betting",
    spotName: "Right wing",
    zone: "Right wing three · sports betting",
    blurb:
      "Onchain sports betting on Overtime Markets, on iOS and as a Farcaster Frame.",
    href: "/project/bsquared",
    external: false,
    x: 17,
    y: 23,
    spread: 2.6,
    label: { x: 24.8, y: 35, align: "right" },
    volume: 16, // PLACEHOLDER
    heat: -0.25, // PLACEHOLDER
  },
  {
    id: "herd",
    title: "Herd",
    stat: "Health · in development",
    section: "Projects",
    role: "take control of your health",
    spotName: "Right corner",
    zone: "Right corner three · health",
    blurb:
      "A new way to take control of your health and get to a diagnosis quicker. In development.",
    href: "/project/herd",
    external: false,
    x: 22,
    y: 5,
    spread: 2.4,
    label: { x: 24.8, y: 16.4, align: "right" },
    volume: 18, // PLACEHOLDER
    heat: -0.05, // PLACEHOLDER
  },
  {
    id: "pogo",
    title: "Pogo",
    stat: "Product engineer · leads AI",
    section: "Work",
    role: "Product engineer, leading AI",
    spotName: "At the rim",
    zone: "At the rim · AI",
    blurb: "Product engineer at Pogo, where I lead AI. Started there as an intern.",
    href: "https://www.joinpogo.com/",
    external: true,
    x: 0,
    y: 6.5,
    spread: 2.6,
    label: { x: 10.2, y: 3, align: "left" },
    volume: 40, // PLACEHOLDER
    heat: 0.6, // PLACEHOLDER
  },
  {
    id: "bashkit",
    title: "Bashkit",
    stat: "Open-source agent tools",
    section: "Projects",
    role: "sandboxed bash for AI agents",
    spotName: "Left elbow",
    zone: "Left elbow · agent tooling",
    blurb: "Open-source SDK for sandboxed bash and agent tool primitives.",
    href: "https://bashkit.dev",
    external: true,
    x: -9,
    y: 16,
    spread: 2,
    label: { x: -14.5, y: 8.6, align: "center" },
    volume: 14, // PLACEHOLDER
    heat: 0.5, // PLACEHOLDER
  },
  {
    id: "jzbui",
    title: "JZB UI",
    stat: "React components",
    section: "Projects",
    role: "my React component library",
    spotName: "Right elbow",
    zone: "Right elbow · UI",
    blurb: "My own React component library.",
    href: "https://jzbui.com",
    external: true,
    x: 9,
    y: 16,
    spread: 2,
    label: { x: 14.5, y: 9.8, align: "center" },
    volume: 11, // PLACEHOLDER
    heat: 0.3, // PLACEHOLDER
  },
  {
    id: "northwestern",
    title: "Northwestern",
    stat: "LOC major · CS minor",
    section: "School",
    role: "Learning & Organizational Change, CS minor",
    spotName: "Free throw line",
    zone: "Free throw line · fundamentals",
    blurb:
      "Learning and Organizational Change major with a Computer Science minor.",
    href: null,
    external: false,
    x: 0,
    y: 19,
    spread: 1.4,
    label: { x: 0, y: 26.2, align: "center" },
    volume: 9, // PLACEHOLDER
    heat: 0.1, // PLACEHOLDER
  },
];

/** The order of the lists under the chart. */
export const ledgerOrder: ReadonlyArray<{
  readonly section: CareerSpot["section"];
  readonly ids: ReadonlyArray<string>;
}> = [
  { section: "Work", ids: ["pogo", "fire", "atomic"] },
  { section: "Projects", ids: ["bashkit", "jzbui", "herd", "bsquared", "iceberg"] },
  { section: "School", ids: ["northwestern"] },
];
