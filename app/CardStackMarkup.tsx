export function CardStackMarkup() {
  return (
    <>
      <svg className="svg-defs" aria-hidden="true" focusable="false">
        <filter id="logoSmear" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="1" seed="8" result="noise"/>
          <feDisplacementMap id="smearMap" in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </svg>

      <header id="logoWrap">
        <img id="logo" src="figma/wordmark.svg" alt="lxmn" draggable="false" />
      </header>

      <main id="stage">
        <article className="card off" data-tab="projects" data-reveal="page" data-title="Opul" data-kind="Identity · Pattern" data-year="2026" data-desc="A blue patterned identity system for a cultural platform." data-overview="Opul is built from one repeating blue motif. The pattern carries the identity on its own, so posters, screens, and print all read as the same system at any size." data-outcome="A small set of rules — one motif, one blue, generous white space — produces a flexible family of layouts without a fixed template.">
          <svg viewBox="0 0 372 252" preserveAspectRatio="xMidYMid slice" style={{position: "absolute", inset: "0", width: "100%", height: "100%"}} role="img" aria-label="Opul blue pattern">
            <defs>
              <pattern id="opulPattern" width="44" height="44" patternUnits="userSpaceOnUse">
                <rect width="44" height="44" fill="#1447c8"/>
                <circle cx="22" cy="22" r="13" fill="none" stroke="#ffffff" stroke-width="3"/>
                <circle cx="22" cy="22" r="5" fill="#ffffff"/>
                <path d="M0 0 L12 0 L0 12 Z M44 0 L32 0 L44 12 Z M0 44 L12 44 L0 32 Z M44 44 L32 44 L44 32 Z" fill="#7fb0ff"/>
              </pattern>
            </defs>
            <rect width="372" height="252" fill="url(#opulPattern)"/>
            <text x="22" y="222" fontFamily="Inter, sans-serif" fontSize="36" font-weight="700" letterSpacing="-1" fill="#ffffff">Opul</text>
          </svg>
        </article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="MMA" data-year="2025" data-back="#d92323" data-ink="#ffffff" data-desc="Fight-night poster series built on a single bold mark.">
          <div className="art art-mma">
            <div className="mma-word">MMA</div>
            <div className="art-label" style={{fontSize: "15px"}}>Fight night series</div>
          </div>
        </article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Goat &amp; Ram" data-year="2024" data-back="#efe3c8" data-ink="#1d1a14" data-desc="Merch graphic pairing two zodiac marks in one stamp.">
          <div className="art art-goatram">
            <svg viewBox="0 0 372 252" style={{position: "absolute", inset: "0", width: "100%", height: "100%"}} aria-hidden="true">
              <path d="M120 132 C96 92 132 52 186 52 C240 52 276 92 252 132" fill="none" stroke="#1d1a14" stroke-width="7" stroke-linecap="round"/>
              <circle cx="186" cy="128" r="46" fill="none" stroke="#1d1a14" stroke-width="7"/>
              <circle cx="166" cy="140" r="6" fill="#1d1a14"/><circle cx="206" cy="140" r="6" fill="#1d1a14"/>
              <path d="M168 160 C178 170 194 170 204 160" fill="none" stroke="#1d1a14" stroke-width="6" stroke-linecap="round"/>
              <path d="M140 92 C128 76 132 58 148 50 M232 92 C244 76 240 58 224 50" fill="none" stroke="#b9772f" stroke-width="8" stroke-linecap="round"/>
            </svg>
            <div className="art-label dark" style={{fontSize: "26px"}}>Goat &amp; Ram</div>
          </div>
        </article>
        <article className="card off" data-tab="projects" data-reveal="page" data-title="Ste" data-kind="Visual identity" data-year="2025" data-desc="A visual identity poster where type becomes the image."><img className="media" src="figma/ste.svg" alt="Ste — visual identity poster" /></article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Self-Portrait" data-year="2024" data-back="#e8b14a" data-ink="#141414" data-desc="Illustrated portrait study in flat colour and grain."><img className="media" src="figma/self-portrait.png" alt="Self-portrait illustration" /></article>
        <article className="card off" data-tab="projects" data-reveal="page" data-title="Farewell" data-kind="Poster" data-year="2024" data-desc="A farewell poster set in a single gesture of type."><img className="media" src="figma/farewell.svg" alt="Farewell poster" /></article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Meridi" data-year="2023" data-back="#f3efe6" data-ink="#141414" data-desc="Typographic poster exploring weight, spacing, and rhythm."><img className="media" src="figma/meridi.png" alt="Meridi typographic poster" /></article>
        <article className="card off" data-tab="projects" data-reveal="page" data-title="Altruist" data-kind="Artwork" data-year="2023" data-desc="Artwork for Altruist, built as a single quiet scene."><img className="media" src="figma/altruist-bg.png" alt="Altruist artwork" /></article>
        <article className="card off" data-tab="projects" data-reveal="page" data-title="Please" data-kind="Product object" data-year="2026" data-desc="A glass object study for Please AI — light, refraction, and restraint." style={{background: "#000000"}}><img className="media" src="figma/please-video.png" alt="Please AI glass object" /></article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Please — Scene" data-year="2026" data-back="#0b3d91" data-ink="#ffffff" data-desc="Scene study for Please AI, shot as a still from a film."><img className="media" src="figma/please-bg.png" alt="Please AI scene" /></article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Motion Loop" data-year="2025" data-back="#141414" data-ink="#ffffff" data-desc="Looping colour-field animation, four seconds end to end.">
          <div className="art"><div className="art-spin"></div>
            <div className="art-label" style={{fontSize: "34px"}}>Motion<br />Loop</div>
          </div>
        </article>
        <article className="card off" data-tab="projects" data-reveal="flip" data-title="Stripes" data-year="2025" data-back="#f3efe6" data-ink="#141414" data-desc="A striped field in motion — pattern as the whole composition.">
          <div className="art"><div className="art-stripes"></div>
            <div className="art-label dark" style={{fontSize: "30px", background: "#f3efe6", padding: "4px 10px"}}>Stripes</div>
          </div>
        </article>
        <article className="card off" data-tab="info">
          <div className="type-card">
            <div className="kicker">Writing</div>
            <div className="big">Notes on<br />design systems</div>
            <div className="small">Short essays on tokens, type, and taste.</div>
          </div>
        </article>
        <article className="card off" data-tab="info">
          <div className="type-card" style={{alignItems: "center", justifyContent: "center", textAlign: "center"}}>
            <img src="figma/wordmark.svg" alt="lxmn mark" style={{height: "160px", width: "auto"}} draggable="false" />
            <div className="kicker" style={{marginTop: "18px"}}>The mark</div>
          </div>
        </article>
        <article className="card off" data-tab="info">
          <div className="type-card dark">
            <div className="kicker">Info</div>
            <div>
              <div className="big" style={{fontSize: "38px"}}>Laxman Regmi</div>
              <div className="small" style={{marginTop: "8px"}}>Product designer + engineer.<br />Selected projects and info in one stack.</div>
            </div>
            <div className="kicker">Projects · Info · Chat</div>
          </div>
        </article>
        <article className="card off" data-tab="info">
          <div className="type-card">
            <div className="kicker">Selected work</div>
            <div className="big">2012 — 2026</div>
            <div className="small">Identity, illustration, and interactive objects across the stack.</div>
          </div>
        </article>
        <article className="card off" data-tab="info">
          <div className="type-card dark">
            <div className="kicker">Currently</div>
            <div className="big" style={{fontSize: "38px"}}>Building in<br />the open</div>
            <div className="small">New projects and notes land here first.</div>
          </div>
        </article>
        <article className="card off" data-tab="chat">
          <div className="type-card dark">
            <div className="kicker">Chat</div>
            <div style={{display: "flex", flexDirection: "column", gap: "10px"}}>
              <div className="bubble">Hi — ask me about a project.</div>
              <div className="bubble">I usually reply within a day.</div>
            </div>
            <div style={{border: "1px solid rgba(247,245,240,.25)", borderRadius: "999px", padding: "10px 16px", fontSize: "14px", opacity: ".6"}}>Message…</div>
          </div>
        </article>
        <article className="card off" data-tab="chat">
          <div className="type-card dark">
            <div className="kicker">Chat</div>
            <div style={{display: "flex", flexDirection: "column", gap: "10px"}}>
              <div className="bubble self">Thanks for stopping by.</div>
              <div className="bubble self">Ask about the process or the outcome.</div>
            </div>
            <div style={{border: "1px solid rgba(247,245,240,.25)", borderRadius: "999px", padding: "10px 16px", fontSize: "14px", opacity: ".6"}}>Type a message…</div>
          </div>
        </article>
        <article className="card off" data-tab="chat">
          <div className="type-card">
            <div className="kicker">Chat</div>
            <div className="big">Say hello</div>
            <div style={{display: "flex", gap: "8px", flexWrap: "wrap"}}>
              <span style={{border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px"}}>Projects</span>
              <span style={{border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px"}}>Process</span>
              <span style={{border: "1px solid #141414", borderRadius: "999px", padding: "6px 12px", fontSize: "12px"}}>Availability</span>
            </div>
          </div>
        </article>
        <article className="card off" data-tab="chat">
          <div className="type-card dark">
            <div className="kicker">Chat</div>
            <div style={{display: "flex", alignItems: "center", gap: "14px"}}>
              <img src="figma/please-video.png" alt="" style={{width: "64px", height: "64px", objectFit: "cover", borderRadius: "50%", background: "#000"}} draggable="false" />
              <div>
                <div style={{fontSize: "17px", fontWeight: "600"}}>Laxman</div>
                <div style={{fontSize: "13px", opacity: ".7"}}>is typing</div>
              </div>
            </div>
            <div style={{display: "flex", gap: "6px"}}>
              <span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span>
            </div>
          </div>
        </article>
        <article className="card off" data-tab="chat">
          <div className="art">
            <img className="media" src="figma/please-bg.png" alt="Please AI scene" />
            <div className="art-label" style={{fontSize: "28px", textShadow: "0 2px 12px rgba(0,0,0,.45)"}}>Open chat</div>
          </div>
        </article>
      </main>

      <nav id="nav" aria-label="Portfolio sections">
        <span className="pill" id="navPill"></span>
        <span id="tabPill" aria-hidden="true"></span>
        <button type="button" data-tab="projects" aria-pressed="true">Projects<span className="tab-count">12</span></button>
        <button type="button" data-tab="info" aria-pressed="false">Info<span className="tab-count">5</span></button>
        <button type="button" data-tab="chat" aria-pressed="false">Chat<span className="tab-count">5</span></button>
      </nav>
    </>
  );
}
