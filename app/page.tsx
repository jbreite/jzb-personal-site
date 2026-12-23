import TextLink from "./ui/components/TextLink";
import ButtonLink from "./ui/components/ButtonLink";
import Image from "next/image";
import CourtIsland from "./ui/court/CourtIsland";
import Avatar from "../assets/avatar.jpg";
import TwitterLogo from "../public/twitterLogo.svg";
import FarcasterLogo from "../public/farcasterLogo.svg";
import LinkedinLogo from "../public/linkedinLogo.svg";
import SubstackLogo from "../public/substackLogo.svg";
import GitHubLogo from "../public/githubLogo.svg";

const FireLink =
  "https://web.archive.org/web/20240502130303/https://www.joinfire.xyz/";
const KerebusSite = "https://www.kerberus.com/";
const AtomicLink = "https://atomic.vc/";
const PogoLink = "https://www.joinpogo.com/";
const TwitterLink = "https://x.com/joshbreite";
const EmailLink = "mailto:joshbreite@gmail.com";
const FarcasterLink = "https://warpcast.com/joshbreite.eth";
const LinkedInLink = "https://www.linkedin.com/in/josh-breite-0ba696173/";
const SubstackLink = "https://joshbreite.substack.com/";
const GitHubLink = "https://github.com/jbreite";

export default function Home() {
  return (
    <>
      <section className="relative left-1/2 w-[min(calc(100vw-1.5rem),60rem)] -translate-x-1/2 rounded-2xl bg-[#f6f4ef] px-3 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-col items-center gap-2 pb-6 text-center">
          <Image
            src={Avatar}
            alt="Josh Breite"
            className="h-14 w-14 rounded-full"
            priority
          />
          <h1 className="text-[clamp(26px,6vw,46px)] font-light uppercase tracking-[0.22em] text-[#3d3a35]">
            Josh Breite
          </h1>
          <p className="text-sm text-[#77736c]">
            Product engineer at Pogo · New York
          </p>
        </header>
        <CourtIsland />
      </section>

      <div className="h-[1px] w-full bg-gray-200 my-8" />

      <h2 className="font-medium">About</h2>
      <div className="flex flex-col gap-y-4 py-6 ">
        <p>
          I live in New York. Currently, I&apos;m a product engineer at{" "}
          <TextLink href={PogoLink} label="Pogo" />.
        </p>
        <p>
          I co-founded <TextLink href={FireLink} label="Fire" external /> a a
          security tool to help users protect funds while interacting with
          crypto. We had 60k+ users who downloaded our extension, while
          protecting over $750m in assets. Fire was acquired by{" "}
          <TextLink href={KerebusSite} label="Kerebus" external />.
        </p>
        <p>
          Before that, I worked for{" "}
          <TextLink label="Atomic" href={AtomicLink} />, starting as an intern
          and then to product manager in residence, where I worked on many
          different types of crypto products.
        </p>
        <p>
          I also worked at <TextLink href={PogoLink} label="Pogo" /> as an
          intern where I worked on product (and other things).
        </p>
        <p>
          I graduated from Northwestern with a major in Learning and
          Organizational Change and a minor in Computer Science.
        </p>

        <p>
          Reach me at either <TextLink href={TwitterLink} label="@joshbreite" />{" "}
          or <TextLink href={EmailLink} label="joshbreite@gmail.com" />.
        </p>
      </div>

      <div className="flex  flex-row gap-x-4 gap-y-2 flex-wrap">
        <ButtonLink href={TwitterLink} label="Twitter" image={TwitterLogo} />
        <ButtonLink
          href={FarcasterLink}
          label="Farcaster"
          image={FarcasterLogo}
        />
        <ButtonLink href={GitHubLink} label="GitHub" image={GitHubLogo} />

        <ButtonLink href={LinkedInLink} label="LinkedIn" image={LinkedinLogo} />
        <ButtonLink href={SubstackLink} label="Substack" image={SubstackLogo} />
      </div>

      <div className="h-[1px] w-full bg-gray-200 my-8" />

      {/* Projects */}
      <div className="flex flex-col gap-y-4">
        <h2 className="font-medium">Projects</h2>
        <ul className="flex flex-col gap-y-2">
          <li>
            <TextLink href="https://jzbui.com" label="JZB UI" external />
          </li>
          <li>
            <TextLink href="https://bashkit.dev" label="Bashkit" external />
          </li>
          <li>
            <TextLink href="/project/herd" label="Herd" />
          </li>
          <li>
            <TextLink href="/project/bsquared" label="Bsquared" />
          </li>
          <li>
            <TextLink href="/project/iceberg" label="Iceberg" />
          </li>
          <li>
            <TextLink href="/project/fire" label="Fire" />
          </li>
        </ul>
      </div>
    </>
  );
}
