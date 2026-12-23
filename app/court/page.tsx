import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ShotChartIsland from "./ShotChartIsland";

export const metadata: Metadata = {
  title: "Shot chart · Josh Breite",
  description: "My career as a Goldsberry-style shot chart.",
};

export default function CourtPage() {
  return (
    <div className="flex flex-col gap-y-6 w-full">
      <div className="flex flex-row justify-between items-center w-full">
        <Link href="/" aria-label="Back">
          <ChevronLeft />
        </Link>
        <h1 className="font-medium">Shot chart</h1>
      </div>
      <p>
        My career as a shot chart, after Kirk Goldsberry. Each spot on the
        court is an area I&apos;ve worked in. Bigger hexes mean more time
        there, and hotter colors mean it went better.
      </p>
      <ShotChartIsland />
      <p className="text-xs text-gray-400">
        Prototype: hex sizes and colors are rough placeholders for now.
      </p>
    </div>
  );
}
