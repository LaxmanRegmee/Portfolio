import type { CSSProperties, ReactNode } from "react";

export type StudyBlock =
  | { kind: "body"; text: string }
  | { kind: "statement"; text: string }
  | { kind: "figure"; src: string; alt: string; className?: string }
  | {
      kind: "row";
      className?: string;
      items: { src: string; alt: string; ratio: string }[];
    };

/* One entry per card. Add a project by adding one entry here.
   Optional fields render as data-* attributes only when present.
   Page cards (reveal: "page") also drive the real /work/[slug] pages. */
export type CardData = {
  tab: string;
  reveal?: string;
  title?: string;
  kind?: string;
  year?: string;
  back?: string;
  ink?: string;
  desc?: string;
  overview?: string;
  outcome?: string;
  style?: CSSProperties;
  image?: string;
  heroImage?: string;
  study?: {
    heading?: string;
    lead?: string;
    blocks?: StudyBlock[];
    meta?: [string, string, boolean?][];
    credit?: string;
  };
  art: ReactNode;
};

export function cardSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "lxmn"
  );
}

function MediaImage({ src, alt }: { src: string; alt: string }) {
  return <img className="media" src={src} alt={alt} />;
}

function ArtLabel({
  children,
  dark,
  style,
}: {
  children: ReactNode;
  dark?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={dark ? "art-label dark" : "art-label"} style={style}>
      {children}
    </div>
  );
}

function TypeCard({
  dark,
  style,
  children,
}: {
  dark?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={dark ? "type-card dark" : "type-card"} style={style}>
      {children}
    </div>
  );
}

const bubbleColumn: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const messageBox: CSSProperties = {
  border: "1px solid rgba(247,245,240,.25)",
  borderRadius: "999px",
  padding: "10px 16px",
  fontSize: "14px",
  opacity: ".6",
};

export const cards: CardData[] = [
  {
    tab: "projects",
    reveal: "page",
    title: "Opul",
    kind: "Identity · Pattern",
    year: "2026",
    desc: "A blue patterned identity system for a cultural platform.",
    overview:
      "Opul is built from one repeating blue motif. The pattern carries the identity on its own, so posters, screens, and print all read as the same system at any size.",
    outcome:
      "A small set of rules — one motif, one blue, generous white space — produces a flexible family of layouts without a fixed template.",
    art: (
      <svg viewBox="0 0 372 252" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }} role="img" aria-label="Opul blue pattern">
        <defs>
          <pattern id="opulPattern" width="44" height="44" patternUnits="userSpaceOnUse">
            <rect width="44" height="44" fill="#1447c8" />
            <circle cx="22" cy="22" r="13" fill="none" stroke="#ffffff" strokeWidth="3" />
            <circle cx="22" cy="22" r="5" fill="#ffffff" />
            <path d="M0 0 L12 0 L0 12 Z M44 0 L32 0 L44 12 Z M0 44 L12 44 L0 32 Z M44 44 L32 44 L44 32 Z" fill="#7fb0ff" />
          </pattern>
        </defs>
        <rect width="372" height="252" fill="url(#opulPattern)" />
        <text x="22" y="222" fontFamily="Inter, sans-serif" fontSize="36" fontWeight="700" letterSpacing="-1" fill="#ffffff">Opul</text>
      </svg>
    ),
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "MMA",
    year: "2025",
    back: "#d92323",
    ink: "#ffffff",
    desc: "Fight-night poster series built on a single bold mark.",
    art: (
      <div className="art art-mma">
        <div className="mma-word">MMA</div>
        <ArtLabel style={{ fontSize: "15px" }}>Fight night series</ArtLabel>
      </div>
    ),
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Goat & Ram",
    year: "2024",
    back: "#efe3c8",
    ink: "#1d1a14",
    desc: "Merch graphic pairing two zodiac marks in one stamp.",
    art: (
      <div className="art art-goatram">
        <svg viewBox="0 0 372 252" style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }} aria-hidden="true">
          <path d="M120 132 C96 92 132 52 186 52 C240 52 276 92 252 132" fill="none" stroke="#1d1a14" strokeWidth="7" strokeLinecap="round" />
          <circle cx="186" cy="128" r="46" fill="none" stroke="#1d1a14" strokeWidth="7" />
          <circle cx="166" cy="140" r="6" fill="#1d1a14" /><circle cx="206" cy="140" r="6" fill="#1d1a14" />
          <path d="M168 160 C178 170 194 170 204 160" fill="none" stroke="#1d1a14" strokeWidth="6" strokeLinecap="round" />
          <path d="M140 92 C128 76 132 58 148 50 M232 92 C244 76 240 58 224 50" fill="none" stroke="#b9772f" strokeWidth="8" strokeLinecap="round" />
        </svg>
        <ArtLabel dark style={{ fontSize: "26px" }}>Goat &amp; Ram</ArtLabel>
      </div>
    ),
  },
  {
    tab: "projects",
    reveal: "page",
    title: "Ste",
    kind: "Visual identity",
    year: "2025",
    desc: "A visual identity poster where type becomes the image.",
    image: "figma/ste.svg",
    art: <MediaImage src="figma/ste.svg" alt="Ste — visual identity poster" />,
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Self-Portrait",
    year: "2024",
    back: "#e8b14a",
    ink: "#141414",
    desc: "Illustrated portrait study in flat colour and grain.",
    art: <MediaImage src="figma/self-portrait.png" alt="Self-portrait illustration" />,
  },
  {
    tab: "projects",
    reveal: "page",
    title: "Farewell",
    kind: "Poster",
    year: "2024",
    desc: "A farewell poster set in a single gesture of type.",
    image: "figma/farewell.svg",
    art: <MediaImage src="figma/farewell.svg" alt="Farewell poster" />,
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Meridi",
    year: "2023",
    back: "#f3efe6",
    ink: "#141414",
    desc: "Typographic poster exploring weight, spacing, and rhythm.",
    art: <MediaImage src="figma/meridi.png" alt="Meridi typographic poster" />,
  },
  {
    tab: "projects",
    reveal: "page",
    title: "Altruist",
    kind: "Artwork",
    year: "2023",
    desc: "Artwork for Altruist, built as a single quiet scene.",
    image: "figma/altruist-bg.png",
    art: <MediaImage src="figma/altruist-bg.png" alt="Altruist artwork" />,
  },
  {
    tab: "projects",
    reveal: "page",
    title: "Please",
    kind: "Product object",
    year: "2026",
    desc: "A glass object study for Please AI — light, refraction, and restraint.",
    style: { background: "#000000" },
    image: "figma/please-video.png",
    heroImage: "figma/case/please-hero.png",
    study: {
      heading: "Please AI",
      lead: "Please AI is a consumer planning app that uses AI to help people organize, decide and act.",
      blocks: [
        {
          kind: "body",
          text: "I led the Please brand from foundation through launch and into the core product. The job was to give an early AI product a clear, expressive identity and carry it all the way into the app, at startup speed.",
        },
        { kind: "figure", src: "figma/case/please-app-hand.png", alt: "The Please app on a phone in hand, next to the Please wordmark" },
        { kind: "figure", src: "figma/case/please-icon-set.png", alt: "The Please icon set", className: "sheet-figure next" },
        {
          kind: "statement",
          text: "The identity covers logo, type, color and iconography, and it had to feel confident and human everywhere from an app icon to a launch site.",
        },
        {
          kind: "row",
          className: "sheet-figure-row row-first",
          items: [
            { src: "figma/case/please-app-icon.png", alt: "The Please app icon", ratio: "466.453 / 566.703" },
            { src: "figma/case/please-helper.png", alt: "The Please helper character in motion", ratio: "319.547 / 566.703" },
          ],
        },
        { kind: "figure", src: "figma/case/please-logotype.png", alt: "The Please logotype", className: "sheet-figure next" },
        {
          kind: "row",
          className: "sheet-figure-row row-tight",
          items: [
            { src: "figma/case/please-logotype-use.png", alt: "The Please logotype in use", ratio: "392 / 477.453" },
            { src: "figma/case/please-brand-tiles.png", alt: "Brand tiles", ratio: "392 / 477.453" },
          ],
        },
        { kind: "figure", src: "figma/case/please-website.png", alt: "The Please website in motion", className: "sheet-figure next" },
        {
          kind: "statement",
          text: "In the app, brand and UX were one set of decisions. Hierarchy, interaction patterns and motion all work toward the same thing: helping people feel sure of a plan.",
        },
        {
          kind: "row",
          className: "sheet-figure-row row-first",
          items: [
            { src: "figma/case/please-ask.png", alt: "The Ask Please button", ratio: "253.391 / 481.078" },
            { src: "figma/case/please-enhance.png", alt: "The enhance interaction in motion", ratio: "253.203 / 481.078" },
            { src: "figma/case/please-subscription.png", alt: "The subscription screen", ratio: "253.391 / 481.078" },
          ],
        },
        {
          kind: "row",
          className: "sheet-figure-row row-tight",
          items: [
            { src: "figma/case/please-onboarding.png", alt: "The onboarding flow in motion", ratio: "386.922 / 483.641" },
            { src: "figma/case/please-first-home.png", alt: "The first-time home screen", ratio: "397.078 / 483.641" },
          ],
        },
      ],
      meta: [
        ["Client", "Please Platforms"],
        ["Service", "Product Design, Branding"],
        ["Vertical", "Consumer AI"],
        ["Year", "2026"],
        ["Website", "Rebuilt in code", true],
      ],
      credit: "Brandee Busch, Brand Design",
    },
    art: <MediaImage src="figma/please-video.png" alt="Please AI glass object" />,
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Please — Scene",
    year: "2026",
    back: "#0b3d91",
    ink: "#ffffff",
    desc: "Scene study for Please AI, shot as a still from a film.",
    art: <MediaImage src="figma/please-bg.png" alt="Please AI scene" />,
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Motion Loop",
    year: "2025",
    back: "#141414",
    ink: "#ffffff",
    desc: "Looping colour-field animation, four seconds end to end.",
    art: (
      <div className="art">
        <div className="art-spin"></div>
        <ArtLabel style={{ fontSize: "34px" }}>Motion<br />Loop</ArtLabel>
      </div>
    ),
  },
  {
    tab: "projects",
    reveal: "flip",
    title: "Stripes",
    year: "2025",
    back: "#f3efe6",
    ink: "#141414",
    desc: "A striped field in motion — pattern as the whole composition.",
    art: (
      <div className="art">
        <div className="art-stripes"></div>
        <ArtLabel dark style={{ fontSize: "30px", background: "#f3efe6", padding: "4px 10px" }}>Stripes</ArtLabel>
      </div>
    ),
  },
  {
    tab: "info",
    art: (
      <TypeCard>
        <div className="kicker">Writing</div>
        <div className="big">Notes on<br />design systems</div>
        <div className="small">Short essays on tokens, type, and taste.</div>
      </TypeCard>
    ),
  },
  {
    tab: "info",
    art: (
      <TypeCard style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <img src="figma/wordmark.svg" alt="lxmn mark" style={{ height: "160px", width: "auto" }} draggable="false" />
        <div className="kicker" style={{ marginTop: "18px" }}>The mark</div>
      </TypeCard>
    ),
  },
  {
    tab: "info",
    art: (
      <TypeCard dark>
        <div className="kicker">Info</div>
        <div>
          <div className="big" style={{ fontSize: "38px" }}>Laxman Regmi</div>
          <div className="small" style={{ marginTop: "8px" }}>Product designer + engineer.<br />Selected projects and info in one stack.</div>
        </div>
        <div className="kicker">Projects · Info · Chat</div>
      </TypeCard>
    ),
  },
  {
    tab: "info",
    art: (
      <TypeCard>
        <div className="kicker">Selected work</div>
        <div className="big">2012 — 2026</div>
        <div className="small">Identity, illustration, and interactive objects across the stack.</div>
      </TypeCard>
    ),
  },
  {
    tab: "info",
    art: (
      <TypeCard dark>
        <div className="kicker">Currently</div>
        <div className="big" style={{ fontSize: "38px" }}>Building in<br />the open</div>
        <div className="small">New projects and notes land here first.</div>
      </TypeCard>
    ),
  },
  {
    tab: "chat",
    art: (
      <TypeCard dark>
        <div className="kicker">Chat</div>
        <div style={bubbleColumn}>
          <div className="bubble">Hi — ask me about a project.</div>
          <div className="bubble">I usually reply within a day.</div>
        </div>
        <div style={messageBox}>Message…</div>
      </TypeCard>
    ),
  },
  {
    tab: "chat",
    art: (
      <TypeCard dark>
        <div className="kicker">Chat</div>
        <div style={bubbleColumn}>
          <div className="bubble self">Thanks for stopping by.</div>
          <div className="bubble self">Ask about the process or the outcome.</div>
        </div>
        <div style={messageBox}>Type a message…</div>
      </TypeCard>
    ),
  },
  {
    tab: "chat",
    art: (
      <TypeCard>
        <div className="kicker">Chat</div>
        <div className="big">Say hello</div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px" }}>Projects</span>
          <span style={{ border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px" }}>Process</span>
          <span style={{ border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px" }}>Availability</span>
        </div>
      </TypeCard>
    ),
  },
  {
    tab: "chat",
    art: (
      <TypeCard dark>
        <div className="kicker">Chat</div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <img src="figma/please-video.png" alt="" style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "50%", background: "#000" }} draggable="false" />
          <div>
            <div style={{ fontSize: "17px", fontWeight: "600" }}>Laxman</div>
            <div style={{ fontSize: "13px", opacity: ".7" }}>is typing</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          <span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span>
        </div>
      </TypeCard>
    ),
  },
  {
    tab: "chat",
    art: (
      <div className="art">
        <MediaImage src="figma/please-bg.png" alt="Please AI scene" />
        <ArtLabel style={{ fontSize: "28px", textShadow: "0 2px 12px rgba(0,0,0,.45)" }}>Open chat</ArtLabel>
      </div>
    ),
  },
];
