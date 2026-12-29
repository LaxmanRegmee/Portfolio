import { cards } from "./cardData";

const tabs = ["projects", "info", "chat"] as const;
const tabLabels: Record<string, string> = {
  projects: "Projects",
  info: "Info",
  chat: "Chat",
};

export function CardStackMarkup() {
  return (
    <>
      <svg className="svg-defs" aria-hidden="true" focusable="false">
        <filter id="logoSmear" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="1" seed="8" result="noise" />
          <feDisplacementMap id="smearMap" in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <header id="logoWrap">
        <img id="logo" src="figma/wordmark.svg" alt="lxmn" draggable="false" />
      </header>

      <main id="stage">
        {cards.map((card, index) => (
          <article
            key={index}
            className="card off"
            data-tab={card.tab}
            data-reveal={card.reveal}
            data-title={card.title}
            data-kind={card.kind}
            data-year={card.year}
            data-back={card.back}
            data-ink={card.ink}
            data-desc={card.desc}
            data-overview={card.overview}
            data-outcome={card.outcome}
            style={card.style}
          >
            {card.art}
          </article>
        ))}
      </main>

      <nav id="nav" aria-label="Portfolio sections">
        <span className="pill" id="navPill"></span>
        <span id="tabPill" aria-hidden="true"></span>
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            data-tab={tab}
            aria-pressed={tab === "projects"}
          >
            {tabLabels[tab]}
            <span className="tab-count">
              {cards.filter((card) => card.tab === tab).length}
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
