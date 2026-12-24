/**
 * The career shot chart on the home page: each spot is something Josh worked on,
 * and its hexes cluster around it like shots in a Kirk Goldsberry chart.
 *
 * To add one, put it in `spots` and in `ledger` below, and give it part of the
 * court in `zoneOf` in lib/court/chart.ts.
 */
type Spot = {
  readonly id: string;
  readonly title: string;
  /** The line beside the name in the list under the chart. */
  readonly role: string;
  /** The spot's place on the court, short. */
  readonly spotName: string;
  readonly blurb: string;
  readonly href: string | null;
  /** Center of the cluster in feet: x from the middle of the court (-25..25), y from the baseline. */
  readonly x: number;
  readonly y: number;
  /** How far the cluster spreads around its center, in feet. */
  readonly spread: number;
  /** Where the label sits, in feet, and which side of the label that point is. */
  readonly label: { readonly x: number; readonly y: number; readonly align: "left" | "center" | "right" };
  /** How big its cluster is, 0 to 1: a rough idea of how much work went into it. */
  readonly size: number;
  /** What colors its cluster, -1 (cool) to 1 (warm). Below 0.5, some of its shots miss. */
  readonly heat: number;
  /** One more line for the card, in Josh's words. Shown once it is written. */
  readonly take: string | null;
  /** The picture on its card: 4:3, small and silent. */
  readonly clip: Clip | null;
};

type Clip =
  | { readonly kind: "image"; readonly src: string; readonly alt: string }
  /** `poster` is its first frame, shown until it plays. */
  | { readonly kind: "video"; readonly src: string; readonly poster: string; readonly alt: string };

const spots = [
  {
    id: "fire",
    title: "Fire",
    role: "Co-founder, acquired by Kerberus",
    spotName: "Left corner",
    blurb:
      "Co-founded a crypto security tool that protected $750M+ for 60k+ users. Acquired by Kerberus.",
    href: "/project/fire",
    x: -22,
    y: 5,
    spread: 2.4,
    label: { x: -24.8, y: 16.4, align: "left" },
    // Leaves the corner below it clear for the notes in HomeCourt.ts.
    size: 0.9,
    heat: 1,
    take: null,
    clip: {
      kind: "video",
      src: "/court/fire.mp4",
      poster: "/court/fire.jpg",
      alt: "The Fire minting game: flip a card, and Fire shows what the transaction will do",
    },
  },
  {
    id: "iceberg",
    title: "Iceberg",
    role: "onchain trading with USDC",
    spotName: "Left wing",
    blurb:
      "Cross-chain token trading with USDC, like a debit card on Coinbase, but onchain.",
    href: "/project/iceberg",
    x: -17,
    y: 23,
    spread: 2.8,
    label: { x: -24.8, y: 35, align: "left" },
    size: 0.7,
    heat: -0.9,
    take: null,
    clip: {
      kind: "video",
      src: "/court/iceberg.mp4",
      poster: "/court/iceberg.jpg",
      alt: "Buying a token with USDC in the Iceberg app",
    },
  },
  {
    id: "atomic",
    title: "Atomic",
    role: "Product manager in residence",
    spotName: "Top of the key",
    blurb:
      "Started as an intern, then product manager in residence, working on many kinds of crypto products.",
    href: "https://atomic.vc/",
    x: 0,
    y: 28.5,
    spread: 3.2,
    label: { x: 0, y: 35, align: "center" },
    size: 0.8,
    heat: 0.2,
    take: null,
    clip: null,
  },
  {
    id: "bsquared",
    title: "Bsquared",
    role: "onchain sports betting",
    spotName: "Right wing",
    blurb:
      "Onchain sports betting on Overtime Markets, on iOS and as a Farcaster Frame.",
    href: "/project/bsquared",
    x: 17,
    y: 23,
    spread: 2.6,
    label: { x: 24.8, y: 35, align: "right" },
    size: 0.7,
    heat: -0.4,
    take: null,
    clip: {
      kind: "video",
      src: "/court/bsquared.mp4",
      poster: "/court/bsquared.jpg",
      alt: "Placing a bet in the Bsquared iOS app",
    },
  },
  {
    id: "herd",
    title: "Herd",
    role: "take control of your health",
    spotName: "Right corner",
    blurb:
      "Helps people understand their medical results and health information, just by asking.",
    href: "/project/herd",
    x: 22,
    y: 5,
    spread: 2.4,
    label: { x: 24.8, y: 16.4, align: "right" },
    size: 0.8,
    heat: 0.6,
    take: null,
    clip: {
      kind: "image",
      src: "/court/herd.jpg",
      alt: "The Herd home screen, with suggested health questions",
    },
  },
  {
    id: "pogo",
    title: "Pogo",
    role: "Product engineer",
    spotName: "At the rim",
    blurb: "Helped build its B2B research platform from first prototype to production.",
    href: "https://www.joinpogo.com/",
    x: 0,
    y: 6.5,
    spread: 2.6,
    label: { x: 10.2, y: 3, align: "left" },
    size: 1,
    heat: 1,
    take: null,
    clip: {
      kind: "video",
      // Cut from the launch film on joinpogo.com/fundraising.
      src: "/court/pogo.mp4",
      poster: "/court/pogo.jpg",
      alt: "Pogo's Audience Builder, finding people who bought a protein bar at Target and charting who they are",
    },
  },
  {
    id: "bashkit",
    title: "Bashkit",
    role: "sandboxed bash for AI agents",
    spotName: "Left elbow",
    blurb: "Open-source SDK for sandboxed bash and agent tool primitives.",
    href: "https://bashkit.dev",
    x: -9,
    y: 16,
    spread: 2,
    label: { x: -14.5, y: 8.6, align: "center" },
    size: 0.6,
    heat: 0.6,
    take: null,
    clip: {
      kind: "image",
      src: "/court/bashkit.jpg",
      alt: "The Bashkit docs, listing its tools",
    },
  },
  {
    id: "jzbui",
    title: "JZB UI",
    role: "my React component library",
    spotName: "Right elbow",
    blurb: "My own React component library.",
    href: "https://jzbui.com",
    x: 9,
    y: 16,
    spread: 2,
    label: { x: 14.5, y: 9.8, align: "center" },
    size: 0.5,
    heat: 0.6,
    take: null,
    clip: {
      kind: "image",
      src: "/court/jzbui.jpg",
      alt: "The JZB UI component library site",
    },
  },
  {
    id: "northwestern",
    title: "Northwestern",
    role: "Learning & Organizational Change, CS minor",
    spotName: "Free throw line",
    blurb:
      "Learning and Organizational Change major with a Computer Science minor.",
    href: null,
    x: 0,
    y: 19,
    spread: 1.4,
    label: { x: 0, y: 25.9, align: "center" },
    size: 0.6,
    heat: 0.2,
    take: null,
    clip: null,
  },
] as const satisfies ReadonlyArray<Spot>;

export type SpotId = (typeof spots)[number]["id"];
export type CareerSpot = Spot & { readonly id: SpotId };

export const careerSpots: ReadonlyArray<CareerSpot> = spots;
export const spotIds: ReadonlyArray<SpotId> = careerSpots.map((spot) => spot.id);
export const spotById = Object.fromEntries(careerSpots.map((spot) => [spot.id, spot])) as Readonly<
  Record<SpotId, CareerSpot>
>;

/** The lists under the chart, in order. */
export const ledger: ReadonlyArray<{ readonly title: string; readonly ids: ReadonlyArray<SpotId> }> = [
  { title: "work", ids: ["pogo", "fire", "atomic"] },
  { title: "projects", ids: ["bashkit", "jzbui", "herd", "bsquared", "iceberg"] },
  { title: "school", ids: ["northwestern"] },
];
