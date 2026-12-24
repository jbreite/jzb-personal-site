import type { SpotId } from "./career";

/** The write-ups at /project/[id]. Each is about a spot on the court, and shares its id. */
type Project = {
  readonly title: string;
  readonly description: string;
  readonly facts: ReadonlyArray<{ readonly label: string; readonly value: string }>;
  readonly content: ReadonlyArray<Work>;
  readonly logo: string;
};

export type Work = {
  readonly type: "video" | "image";
  readonly url: string;
  /** Its own size, in pixels. */
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly description: string;
};

const all = {
  fire: {
    title: "Fire",
    description:
      "A crypto security tool protecting over $750M in assets for 60,000+ users.",
    facts: [
      { label: "my part", value: "Led product, design, and growth" },
      { label: "what happened", value: "Acquired by Kerberus" },
    ],
    content: [
      {
        type: "video",
        url: "/fire/fireMintingGame.mp4",
        width: 1280,
        height: 720,
        title: "Fire Minting Game",
        description:
          "The minting game was the first moment of delight that we wanted users to experience. We had them use the simulator to be able to know which card to get and not get 'rekt'!",
      },
      {
        type: "image",
        url: "/fire/fireFirstDesigns.jpg",
        width: 1160,
        height: 552,
        title: "First designs + Ads for the Fire Extension",
        description:
          "These initial designs gained significant traction on Twitter. The combination of compelling ad copy and clear messaging proved crucial for expanding our user base.",
      },
      {
        type: "image",
        url: "/fire/fireSimulatorUI.png",
        width: 2168,
        height: 1536,
        title: "Fire Simulator UI",
        description:
          "This was the updated UI for the simulator that was built after our initial rush of users. It included enhancements and a design system for different types of core transactions on Ethereum.",
      },
      {
        type: "image",
        url: "/fire/fireTransactionOfTheDay.png",
        width: 418,
        height: 844,
        title: "Transaction of the Day",
        description:
          "A hackathon project that turned into a real product the team built a way to encourage users to perform one transaction per day on Ethereum, designed to increase engagement with the extension and our future wallet.",
      },
    ],
    logo: "/fire/fireLogo.svg",
  },
  iceberg: {
    title: "Iceberg",
    description:
      "A consumer-friendly crypto platform for cross-chain token trading using USDC, similar to using a debit card on Coinbase, but onchain.",
    facts: [
      { label: "my part", value: "Led product, design, and frontend development" },
      { label: "what happened", value: "The Interface app put its For You concept in production" },
    ],
    content: [
      {
        type: "video",
        url: "/iceberg/icebergRecording-8:27.mov",
        width: 1916,
        height: 1442,
        title: "Iceberg Demo",
        description:
          "Demo of the Iceberg app showcasing the complete user experience: managing buying power, token swaps, and token portfolio visualization.",
      },
      {
        type: "image",
        url: "/iceberg/icebergForYou.png",
        width: 988,
        height: 1804,
        title: "For You Pages",
        description:
          "This concept showcased how users could interact with on-chain activities in a social context, including the ability to comment on token swaps. (Special thanks to Interface for implementing this in production!)",
      },
      {
        type: "image",
        url: "/iceberg/icebergProfilePage.png",
        width: 988,
        height: 1804,
        title: "Profile Pages",
        description:
          "Enables users to track their onchain activity, view personal swaps and comments. Users can follow other traders and configure automated copy trading functionality.",
      },
      {
        type: "image",
        url: "/iceberg/farcasterIndex.png",
        width: 542,
        height: 384,
        title: "Iceberg Farcaster Index",
        description:
          "This concept was developed as an advertising campaign to gauge user interest across Farcaster and Twitter platforms. It integrated both individual token pages and index features from the app.",
      },
    ],
    logo: "/iceberg/icebergLoog.png",
  },
  herd: {
    title: "Herd",
    description:
      "A new way to take control of your health. Herd will help you understand your health and give you the tools to get to a diagnosis quicker.",
    facts: [
      { label: "built with", value: "React Native, for iOS" },
      { label: "where it is", value: "Paused for now" },
    ],
    content: [
      {
        type: "image",
        url: "/herd/herd-home.png",
        width: 418,
        height: 844,
        title: "Herd Home",
        description:
          "The Herd home page provides users with personalized health guidance through targeted questions, covering everything from lab test results to current symptoms like the common cold.",
      },
      {
        type: "image",
        url: "/herd/herd-history.png",
        width: 418,
        height: 844,
        title: "Herd History",
        description:
          "A complete reimagining of electronic health record (EHR) presentation. Transforms raw medical data into an intuitive, chronological timeline of your health journey.",
      },
      {
        type: "image",
        url: "/herd/herd-context.png",
        width: 418,
        height: 844,
        title: "Herd Context",
        description:
          "Herd Context enables users to seamlessly reference their health documents and past conversations, serving as a powerful search tool for your electronic health records — similar to how Cursor works for code.",
      },
      {
        type: "image",
        url: "/herd/herd-chat.png",
        width: 410,
        height: 844,
        title: "Herd Chat",
        description:
          "A chat interface that enables users to explore their health concerns in depth, providing personalized guidance and care recommendations based on their unique medical history.",
      },
    ],
    logo: "/herd/herdLogo.png",
  },
  bsquared: {
    title: "Bsquared",
    description:
      "A cross-platform sports betting application built on Overtime Markets, enabling onchain wagers through iOS and Farcaster Frame V2.",
    facts: [{ label: "built with", value: "React Native (mobile) and Next.js (web)" }],
    content: [
      {
        type: "video",
        url: "/bsquared/kcOverOpendingDaySquare.mov",
        width: 1080,
        height: 1080,
        title: "Placing a bet",
        description:
          "Placing a bet on the mobile app through a created Coinbase smart wallet where the user doesn't need to pay gas and can just use USDC like a debit card on DraftKings.",
      },
      {
        type: "video",
        url: "/bsquared/frameBets.mov",
        width: 720,
        height: 720,
        title: "Farcaster Frame V2",
        description:
          "Transformed the original iOS application into a Next.js-powered platform that integrates with Farcaster Frame V2, enabling seamless betting directly from social feeds.",
      },
      {
        type: "video",
        url: "/bsquared/bsquaredIosOnboarding.mov",
        width: 720,
        height: 720,
        title: "Mobile Onboarding",
        description:
          "Streamlined onboarding experience allowing users to customize their wallet and begin sports betting. Built with React Reanimated for smooth animations.",
      },
      {
        type: "video",
        url: "/bsquared/betTabInteractionStates.mov",
        width: 1080,
        height: 1080,
        title: "Mobile Bet Tab Interaction States",
        description:
          "Built with React Reanimated, this video demonstrates the different interaction states on the bet tab, making it feel like DraftKings or FanDuel.",
      },
    ],
    logo: "/bsquared/bsquaredLogo.png",
  },
} satisfies Partial<Record<SpotId, Project>>;

type ProjectId = keyof typeof all;

export const projects: Readonly<Record<ProjectId, Project>> = all;
export const projectIds = Object.keys(all) as ReadonlyArray<ProjectId>;

export const isProjectId = (id: string): id is ProjectId => Object.hasOwn(all, id);
