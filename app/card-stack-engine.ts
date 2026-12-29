
// @ts-nocheck
/* Card stack engine. Moved from public/infinite-card-stack.js.
   Runs once against the rendered stack markup. */
export function startCardStack() {
  if (typeof window === "undefined") return;
  if (window.__lxmnStackStarted) return;
  window.__lxmnStackStarted = true;
  "use strict";

  var stage = document.getElementById("stage");
  var nav = document.getElementById("nav");
  var pill = document.getElementById("navPill");
  var logoWrap = document.getElementById("logoWrap");
  var logo = document.getElementById("logo");
  var smearMap = document.getElementById("smearMap");
  /* Repeat short categories to at least 9 cards so the loop has no gaps. */
  ["projects", "info", "chat"].forEach(function (tab) {
    var group = Array.prototype.slice.call(stage.querySelectorAll('.card[data-tab="' + tab + '"]'));
    var need = group.length;
    while (need < 9 && group.length) {
      group.forEach(function (src) {
        var clone = src.cloneNode(true);
        clone.dataset.clone = "1";
        stage.appendChild(clone);
        need++;
      });
    }
  });
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var tabPill = document.getElementById("tabPill");
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll("#nav button"));
  var activeTab = "projects";
  var list = cards.filter(function (c) { return c.dataset.tab === activeTab; });
  var N = list.length;

  function positionTabPill() {
    var btn = null;
    for (var i = 0; i < tabButtons.length; i++) {
      if (tabButtons[i].dataset.tab === activeTab) btn = tabButtons[i];
    }
    if (!btn) return;
    /* Matches the fixed -18px pill inset in the CSS. */
    var padX = 18;
    tabPill.style.width = (btn.offsetWidth + padX * 2) + "px";
    tabPill.style.transform = "translateX(" + (btn.offsetLeft - padX) + "px)";
  }
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  /* The .app.reduce CSS rules need the reduce class on the .app element. */
  function syncReducedClass() {
    document.body.classList.toggle("reduce", reduced.matches);
  }
  syncReducedClass();
  if (reduced.addEventListener) reduced.addEventListener("change", syncReducedClass);

  /* Wrap each card's artwork as a flip front face; build the back face. */
  function cardMeta(card) {
    var title = card.dataset.title || "";
    if (!title) { var big = card.querySelector(".big"); if (big) title = big.innerText.trim().split("\n")[0]; }
    if (!title) { var img = card.querySelector("img[alt]"); if (img) title = img.getAttribute("alt"); }
    if (!title) { var lab = card.querySelector(".art-label"); if (lab) title = lab.textContent.trim(); }
    var desc = card.dataset.desc || "";
    if (!desc) { var small = card.querySelector(".small"); if (small) desc = small.innerText.trim(); }
    return {
      title: title || "lxmn",
      desc: desc,
      year: card.dataset.year || card.dataset.tab.toUpperCase(),
      kind: card.dataset.kind || "",
      reveal: card.dataset.reveal || "flip"
    };
  }
  cards.forEach(function (card) {
    var meta = cardMeta(card);
    if (!card.dataset.reveal) card.dataset.reveal = meta.reveal;
    /* Reference DOM: data-type and data-card-id="card-<type>-<slug>". */
    var cardType = card.dataset.tab === "chat" ? "writing" :
      card.dataset.tab === "info" ? "info" :
      meta.reveal === "page" ? "case" :
      card.querySelector("img.media") ? "snapshot" : "project";
    var slug = meta.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "lxmn";
    card.dataset.type = cardType;
    card.dataset.cardId = "card-" + cardType + "-" + slug;
    /* Reference DOM: data-rich / data-opens mark cards that open a detail page. */
    var rich = meta.reveal === "page";
    card.dataset.rich = rich ? "true" : "false";
    if (rich) card.dataset.opens = slug;
    var lift = document.createElement("div"); lift.className = "lift";
    var inner = document.createElement("div"); inner.className = "inner";
    var front = document.createElement("div"); front.className = "face front";
    while (card.firstChild) front.appendChild(card.firstChild);
    var back = document.createElement("div"); back.className = "face back";
    back.style.background = card.dataset.back || (card.dataset.tab === "chat" ? "#171512" : card.dataset.tab === "info" ? "#f7f2e9" : "#141414");
    back.style.color = card.dataset.ink || (card.dataset.tab === "chat" ? "#f7f5f0" : card.dataset.tab === "info" ? "#141414" : "#ffffff");
    var y = document.createElement("div"); y.className = "back-year";
    y.textContent = meta.year + (meta.kind ? " · " + meta.kind : "");
    var mid = document.createElement("div");
    var t = document.createElement("div"); t.className = "back-title"; t.textContent = meta.title;
    mid.appendChild(t);
    if (meta.desc) { var d = document.createElement("div"); d.className = "back-desc"; d.textContent = meta.desc; mid.appendChild(d); }
    var f = document.createElement("div"); f.className = "back-foot"; f.textContent = "lxmn — " + card.dataset.tab;
    back.appendChild(y); back.appendChild(mid); back.appendChild(f);
    inner.appendChild(front); inner.appendChild(back); lift.appendChild(inner); card.appendChild(lift);
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", rich ? "Open " + meta.title : meta.title + ", show details");
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activateCard(card); }
    });
  });
  cards.forEach(function (card) {
    if (card.dataset.clone) {
      card.tabIndex = -1;
      card.removeAttribute("role");
      card.setAttribute("aria-hidden", "true");
    }
  });

  /* Reference geometry: 406 x 872 viewport, scaled proportionally.
     Mobile uses the Figma mobile frame instead: 402 px wide, front
     card 370 x 252.27 px, radius 16.818 px, front card top at 500 px.
     Depth cards scale by 0.9, 0.8, 0.7, 0.6, 0.5 (see topAt). */
  var u = 1, vh = 872;
  var cardW = 372, cardH = 252, y0 = 500;

  var resizeQueued = false;
  var stableMobileW = 0, stableMobileH = 0;
  function resize() {
    var vw = window.innerWidth;
    vh = window.innerHeight;
    /* Mobile browsers fire resize when the URL bar shows or hides
       during scroll. While the case study is open, do not rebuild
       the hidden stack. Only keep the overlay filled to the bottom. */
    if (pageOverlay) {
      if (pageOverlay.classList.contains("is-live")) {
        pageOverlay.style.height = vw <= 640
          ? "calc(100svh - " + (parseFloat(pageOverlay.style.top) || 0) + "px)"
          : (vh - (parseFloat(pageOverlay.style.top) || 0)) + "px";
      }
      return;
    }
    var isMobile = vw <= 640;
    var baseCardW = 372, baseCardH = 252, baseRadius = 16;
    if (isMobile) {
      /* Fit the whole 402 x 872 Figma frame inside the viewport.
         Width-only scale made cards overflow on short screens.
         Use the stable small-viewport height (svh behavior): the
         smallest layout height seen at this width, so cards do not
         resize when mobile browser chrome shows or hides. */
      var layoutH = vh;
      if (window.visualViewport && window.visualViewport.scale > 0) {
        layoutH = Math.round(window.visualViewport.height * window.visualViewport.scale) || vh;
      }
      if (stableMobileW !== vw) { stableMobileW = vw; stableMobileH = layoutH; }
      stableMobileH = Math.min(stableMobileH, layoutH);
      u = Math.min(vw / 402, stableMobileH / 872);
      baseCardW = 370;
      baseCardH = 252.27;
      baseRadius = 16.818;
    } else {
      u = Math.min(vw / 406, vh / 872);
    }
    cardW = baseCardW * u;
    cardH = baseCardH * u;
    y0 = 500 * u;
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.width = cardW + "px";
      cards[i].style.height = cardH + "px";
      cards[i].style.marginLeft = (-cardW / 2) + "px";
      cards[i].style.borderRadius = (baseRadius * u) + "px";
    }
    logo.style.width = (97 * u) + "px";
    logo.style.height = (78 * u) + "px";
    logoWrap.style.top = ((36 - 39) * u) + "px";
    var navTop = 825 * u;
    /* Keep the nav on screen on short mobile viewports. */
    if (isMobile) navTop = Math.min(navTop, Math.max(0, vh - 49 * u));
    nav.style.top = navTop + "px";
    /* Nav text size stays at the desktop CSS size (13px, gap 28px)
       at every viewport. Do not scale it with u: that made the
       mobile tabs about 12px. The pill follows the fixed size. */
    positionTabPill();
  }
  /* Coalesce resize bursts (URL bar, rotation) into one per frame.
     visualViewport covers mobile browser chrome changes that do
     not always fire a window resize. */
  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(function () { resizeQueued = false; resize(); });
  }
  window.addEventListener("resize", queueResize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", queueResize);
  resize();

  function topAt(d) {
    return y0 - (cardH / 20) * d * (11 - d);
  }
  function wrapDepth(raw) {
    return (((raw + 2) % N) + N) % N - 2;
  }
  function clamp01(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }

  var PX_PER_CARD = 100, OMEGA = 8, MIN_DELTA = 4;
  var progress = 0, velocity = 0, goal = 0;   /* goal is always a whole number */
  var acc = 0, base = 0;
  var lastInput = performance.now();
  var lastFrame = performance.now();
  var travelResolve = null;

  var dragging = false;
  var downCard = null, downX = 0, downY = 0, downT = 0;
  var downFlipCard = null, downFlipToBack = false;
  var lastY = 0;
  var dragAcc = 0, dragBase = 0;
  var lastSmearStep = 0;

  var v = 0;         /* smoothed normalised scroll speed 0..1 */
  var m = 0;         /* 1 while moving, 0 at rest */

  /* Idle auto-advance: after 4000ms with no interaction, goal moves
     by -1. The hold between steps is 1500ms. The spring in frame()
     moves progress; idle input only changes goal. */
  var idleHoldUntil = 0;
  var idleHiddenAt = 0;

  function stopIdle() {
    /* Idle advance only changes goal. No animation exists to stop. */
  }
  function noteInteraction() {
    stopIdle();
    lastInput = performance.now();
  }
  function canIdle(now) {
    return !reduced.matches && !document.hidden &&
      uiState === "idle" && !flippedCard && !pageOverlay &&
      !switchAnim && !dragging &&
      now >= idleHoldUntil && now - lastInput >= 4000 &&
      Math.abs(progress - goal) < 0.001 &&
      Math.abs(velocity) < 0.01;
  }

  /* Wheel input only changes goal. Frame() is the only code that
     changes progress. No timer, step cap, or momentum filter runs. */
  window.addEventListener("wheel", function (e) {
    if (pageOpen) return;
    if (e.ctrlKey || pageOverlay) return;
    /* Wheel input interrupts a tab switch or a card flip at once. */
    if (switchAnim) finishSwitchNow();
    if (flippingCard || flippedCard) cancelCardAnim();
    e.preventDefault();
    var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    var dy = e.deltaY * unit;
    if (Math.abs(dy) < MIN_DELTA) return;
    var now = performance.now();
    if (now - lastInput > 150 || dy * acc < 0) { acc = 0; base = goal; }
    lastInput = now;
    acc += dy;
    var steps = Math.sign(acc) * Math.round(Math.abs(acc) / PX_PER_CARD);
    goal = base + steps;
    /* Wheel input during card travel cancels the pending reveal. */
    if (travelResolve) {
      animToken++;
      var travelDone = travelResolve;
      travelResolve = null;
      if (uiState === "travelling") uiState = "idle";
      travelDone();
    }
  }, { passive: false });

  stage.addEventListener("pointerdown", function (e) {
    downCard = e.target && e.target.closest ? e.target.closest(".card") : null;
    downX = e.clientX; downY = e.clientY; downT = performance.now();
    if (pageOverlay || uiState === "opening" || uiState === "closing") return;
    /* Grabbing the stack interrupts any running animation at once:
       a tab switch finishes now, travel and flips cancel now. */
    if (switchAnim) finishSwitchNow();
    downFlipCard = flippingCard || flippedCard;
    downFlipToBack = flippingCard ? flippingToBack : !!flippedCard;
    if (uiState === "travelling" || flippingCard || flippedCard) cancelCardAnim();
    dragging = true;
    lastY = e.clientY;
    dragAcc = 0; dragBase = goal;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    lastInput = performance.now();
  });

  stage.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dy = e.clientY - lastY;
    lastY = e.clientY;
    /* Touch drag only changes goal, by whole cards. */
    dragAcc += -dy;
    goal = dragBase + Math.sign(dragAcc) * Math.round(Math.abs(dragAcc) / PX_PER_CARD);
    lastInput = performance.now();
  });

  function endDrag() {
    downFlipCard = null;
    downFlipToBack = false;
    if (!dragging) return;
    dragging = false;
    dragAcc = 0;
    lastInput = performance.now();
  }
  stage.addEventListener("pointerup", function (e) {
    var c = downCard; downCard = null;
    var flipCard = downFlipCard, flipToBack = downFlipToBack;
    endDrag();
    if (!c || pageOverlay) return;
    var dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist < 8 && performance.now() - downT < 600) {
      /* A tap on a flipping card already cancelled the flip on
         pointerdown. Do not flip it again. */
      if (flipCard && c === flipCard && flipToBack) return;
      activateCard(c);
    }
  });
  stage.addEventListener("pointercancel", function () { downCard = null; endDrag(); });

  /* Any real interaction resets the idle clock. Mouse movement alone does not. */
  window.addEventListener("pointerdown", noteInteraction, { passive: true });
  window.addEventListener("keydown", noteInteraction);
  document.addEventListener("touchstart", noteInteraction, { passive: true });

  /* Pause while the tab is hidden. Shift the step start, the hold end and
     the idle clock by the hidden time, so no missed steps play on return. */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      idleHiddenAt = performance.now();
      return;
    }
    if (!idleHiddenAt) return;
    var delta = performance.now() - idleHiddenAt;
    idleHiddenAt = 0;
    idleHoldUntil += delta;
    lastInput += delta;
    lastFrame = performance.now();
  });

  /* Tab switch handoff: pill slides, old stack leaves as a group,
     a brief empty moment, then the new stack enters back to front. */
  var switchToken = 0;
  var switchAnim = null;
  var switchTimer1 = null, switchTimer2 = null;
  /* Interrupt a tab switch at once. The pending timers become no-ops. */
  function cancelSwitchTimers() {
    switchToken++;
    if (switchTimer1) { clearTimeout(switchTimer1); switchTimer1 = null; }
    if (switchTimer2) { clearTimeout(switchTimer2); switchTimer2 = null; }
    switchAnim = null;
  }
  function clearCardSwitchStyles() {
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.opacity = "";
      cards[i].style.visibility = "";
      cards[i].style.filter = "";
    }
  }
  /* Finish the current switch now. The target tab is shown at once. */
  function finishSwitchNow() {
    if (!switchAnim) return;
    cancelSwitchTimers();
    applyTabVisibility();
    goal = Math.round(goal / N) * N;
    v = 0;
    clearCardSwitchStyles();
  }
  function applyTabVisibility() {
    list = cards.filter(function (c) { return c.dataset.tab === activeTab; });
    N = list.length;
    document.body.dataset.filter = activeTab === "chat" ? "writing" : activeTab;
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.display = list.indexOf(cards[i]) >= 0 ? "" : "none";
    }
  }
  function setTab(tab) {
    if (tab === activeTab) return;
    /* The case study covers the nav while it is open. All other
       animations are interruptible: a new tap takes effect at once,
       like an iOS tap during a transition. */
    if (pageOverlay) return;
    stopIdle();
    var interrupted = !!switchAnim || isBusy();
    cancelCardAnim();
    activeTab = tab;
    for (var i = 0; i < tabButtons.length; i++) {
      tabButtons[i].setAttribute(
        "aria-pressed",
        tabButtons[i].dataset.tab === tab ? "true" : "false"
      );
    }
    positionTabPill();
    dragging = false;
    var leaveMs = reduced.matches ? 0 : 350;
    var gapMs = reduced.matches ? 0 : 50;
    var enterMs = reduced.matches ? 0 : 430;
    if (interrupted) {
      /* Do not replay a leave phase. Show the new tab at once and
         enter it from the current frame. */
      cancelSwitchTimers();
      var enterToken = ++switchToken;
      applyTabVisibility();
      goal = Math.round(goal / N) * N;
      v = 0;
      clearCardSwitchStyles();
      if (reduced.matches) return;
      switchAnim = {
        phase: "entering",
        start: performance.now(),
        front0: ((Math.round(progress) % N) + N) % N,
        enterStart: performance.now()
      };
      switchTimer2 = setTimeout(function () {
        if (enterToken !== switchToken) return;
        switchAnim = null;
        switchTimer2 = null;
        clearCardSwitchStyles();
      }, enterMs);
      return;
    }
    var token = ++switchToken;
    switchAnim = {
      phase: "leaving",
      start: performance.now(),
      front0: ((Math.round(progress) % N) + N) % N,
      enterStart: 0
    };
    switchTimer1 = setTimeout(function () {
      if (token !== switchToken || !switchAnim) return;
      switchTimer1 = null;
      applyTabVisibility();
      /* Show the first card of the new tab. Goal stays a whole number. */
      goal = Math.round(goal / N) * N;
      v = 0;
      for (var j = 0; j < list.length; j++) {
        list[j].style.opacity = "0";
        list[j].style.visibility = "hidden";
        list[j].style.filter = "";
      }
      switchAnim.phase = "entering";
      switchAnim.enterStart = performance.now() + gapMs;
    }, leaveMs);
    switchTimer2 = setTimeout(function () {
      if (token !== switchToken) return;
      switchTimer2 = null;
      switchAnim = null;
      for (var k = 0; k < list.length; k++) list[k].style.filter = "";
    }, leaveMs + gapMs + enterMs);
  }
  for (var b = 0; b < tabButtons.length; b++) {
    (function (btn) {
      btn.addEventListener("click", function () { setTab(btn.dataset.tab); });
    })(tabButtons[b]);
  }
  applyTabVisibility();

  /* First load and refresh use the same back-to-front entrance as a tab switch. */
  switchAnim = {
    phase: "entering",
    start: performance.now(),
    front0: 0,
    enterStart: performance.now() + (reduced.matches ? 0 : 60)
  };
  var loadToken = ++switchToken;
  switchTimer2 = setTimeout(function () {
    if (loadToken !== switchToken) return;
    switchTimer2 = null;
    switchAnim = null;
    for (var li = 0; li < list.length; li++) list[li].style.filter = "";
  }, reduced.matches ? 0 : 490);

  /* Logo blur effect is off. */
  var proxBlur = 0;
  logo.style.filter = "none";

  /* State machine: idle -> travelling -> flipped/opening -> open/flipped -> closing -> idle. */
  var uiState = "idle";
  var flippedCard = null;
  var flippingCard = null;
  var flippingToBack = false;
  /* Bumped on every cancel. Stale promise chains check this token
     and stop, so a cancelled animation cannot finish behind the
     user's back and override the interrupting tap. */
  var animToken = 0;
  var openCard = null;
  var pageOverlay = null;
  var pageOpen = false;

  function dur(ms) { return reduced.matches ? 0 : ms; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, dur(ms)); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function isBusy() {
    return uiState === "travelling" || uiState === "opening" || uiState === "flipping" ||
      uiState === "unflipping" || uiState === "closing";
  }
  function frontIndex() { return ((Math.round(progress) % N) + N) % N; }

  /* A card click only changes goal, by whole cards. Frame() resolves
     the travel promise when the spring settles exactly on goal.
     The clicked card comes through the stack like a queue: goal moves
     by the card's wrapped depth, so the cards ahead of it drop down
     (negative depth) and the clicked card advances to the front
     instead of the whole stack scrolling the long way upward. */
  function travelTo(card) {
    return new Promise(function (resolve) {
      var idx = list.indexOf(card);
      if (idx < 0) { resolve(); return; }
      var cur = Math.round(progress);
      var depth = wrapDepth(cur - idx);
      if (depth === 0) { resolve(); return; }
      stopIdle();
      uiState = "travelling";
      dragging = false;
      goal = cur - depth;
      travelResolve = resolve;
    });
  }

  /* Cancel travel and flip work at once. CSS transitions on the
     card face then animate back from the current position. */
  function cancelCardAnim() {
    animToken++;
    if (travelResolve) {
      var done = travelResolve;
      travelResolve = null;
      done();
    }
    if (flippingCard) {
      flippingCard.classList.remove("flipped");
      flippingCard = null;
    }
    if (flippedCard) {
      flippedCard.classList.remove("flipped");
      flippedCard = null;
    }
    if (uiState !== "open" && uiState !== "closing") uiState = "idle";
  }

  function flipTo(card, toBack) {
    stopIdle();
    var token = ++animToken;
    flippingCard = card;
    flippingToBack = toBack;
    uiState = toBack ? "flipping" : "unflipping";
    card.classList.toggle("flipped", toBack);
    var chain = sleep(170).then(function () {
      if (token !== animToken) return;
      flippingCard = null;
      flippedCard = toBack ? card : null;
      uiState = toBack ? "flipped" : "idle";
    });
    chain._animToken = token;
    return chain;
  }

  function heroArtwork(card) {
    var src = card.querySelector(".face.front");
    if (!src) return null;
    var clone = src.cloneNode(true);
    clone.classList.remove("face", "front");
    clone.setAttribute("aria-hidden", "true");
    return clone;
  }

  function buildSheet(card, meta) {
    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }
    function figSingle(src, alt, cls) {
      var f = el("div", cls);
      var img = document.createElement("img");
      img.src = src; img.alt = alt; img.loading = "lazy";
      /* Async decode and no image drag keep the first scroll smooth. */
      img.decoding = "async"; img.draggable = false; img.fetchPriority = "low";
      f.appendChild(img);
      return f;
    }
    function figRow(items, cls) {
      var row = el("div", cls);
      items.forEach(function (it) {
        var f = document.createElement("figure");
        f.style.aspectRatio = it.ratio;
        var img = document.createElement("img");
        img.src = it.src; img.alt = it.alt; img.loading = "lazy";
        img.decoding = "async"; img.draggable = false; img.fetchPriority = "low";
        f.appendChild(img);
        row.appendChild(f);
      });
      return row;
    }
    function figFooter(pairs, credit) {
      var footer = el("div", "sheet-footer");
      var dl = el("dl", "sheet-meta");
      pairs.forEach(function (pair) {
        var wrap = document.createElement("div");
        wrap.appendChild(el("dt", null, pair[0]));
        if (pair[2]) {
          var dd = el("dd", "sheet-meta-link");
          dd.appendChild(el("span", null, pair[1]));
          var ext = document.createElement("img");
          ext.src = "figma/case/external.svg"; ext.alt = "";
          dd.appendChild(ext);
          wrap.appendChild(dd);
        } else {
          wrap.appendChild(el("dd", null, pair[1]));
        }
        dl.appendChild(wrap);
      });
      footer.appendChild(dl);
      footer.appendChild(el("div", "sheet-credits-title", "Credits"));
      footer.appendChild(el("div", "sheet-foot", credit));
      return footer;
    }
    var inner = el("div", "page-sheet-inner");
    var header = el("div", "sheet-header");
    var h1 = el("h1", null, meta.title); h1.tabIndex = -1;
    header.appendChild(h1);
    var isPlease = meta.title === "Please";
    if (isPlease) {
      h1.textContent = "Please AI";
      header.appendChild(el("p", "sheet-lead", "Please AI is a consumer planning app that uses AI to help people organize, decide and act."));
    } else if (meta.desc) {
      header.appendChild(el("p", "sheet-lead", meta.desc));
    }
    inner.appendChild(header);
    if (isPlease) {
      /* Exact detail design from Figma node 122:960. */
      inner.appendChild(el("p", "sheet-body-text", "I led the Please brand from foundation through launch and into the core product. The job was to give an early AI product a clear, expressive identity and carry it all the way into the app, at startup speed."));
      inner.appendChild(figSingle("figma/case/please-app-hand.png", "The Please app on a phone in hand, next to the Please wordmark", "sheet-figure"));
      inner.appendChild(figSingle("figma/case/please-icon-set.png", "The Please icon set", "sheet-figure next"));
      inner.appendChild(el("p", "sheet-statement", "The identity covers logo, type, color and iconography, and it had to feel confident and human everywhere from an app icon to a launch site."));
      inner.appendChild(figRow([
        { src: "figma/case/please-app-icon.png", alt: "The Please app icon", ratio: "466.453 / 566.703" },
        { src: "figma/case/please-helper.png", alt: "The Please helper character in motion", ratio: "319.547 / 566.703" }
      ], "sheet-figure-row row-first"));
      inner.appendChild(figSingle("figma/case/please-logotype.png", "The Please logotype", "sheet-figure next"));
      inner.appendChild(figRow([
        { src: "figma/case/please-logotype-use.png", alt: "The Please logotype in use", ratio: "392 / 477.453" },
        { src: "figma/case/please-brand-tiles.png", alt: "Brand tiles", ratio: "392 / 477.453" }
      ], "sheet-figure-row row-tight"));
      inner.appendChild(figSingle("figma/case/please-website.png", "The Please website in motion", "sheet-figure next"));
      inner.appendChild(el("p", "sheet-statement", "In the app, brand and UX were one set of decisions. Hierarchy, interaction patterns and motion all work toward the same thing: helping people feel sure of a plan."));
      inner.appendChild(figRow([
        { src: "figma/case/please-ask.png", alt: "The Ask Please button", ratio: "253.391 / 481.078" },
        { src: "figma/case/please-enhance.png", alt: "The enhance interaction in motion", ratio: "253.203 / 481.078" },
        { src: "figma/case/please-subscription.png", alt: "The subscription screen", ratio: "253.391 / 481.078" }
      ], "sheet-figure-row row-first"));
      inner.appendChild(figRow([
        { src: "figma/case/please-onboarding.png", alt: "The onboarding flow in motion", ratio: "386.922 / 483.641" },
        { src: "figma/case/please-first-home.png", alt: "The first-time home screen", ratio: "397.078 / 483.641" }
      ], "sheet-figure-row row-tight"));
      inner.appendChild(figFooter([
        ["Client", "Please Platforms"],
        ["Service", "Product Design, Branding"],
        ["Vertical", "Consumer AI"],
        ["Year", "2026"],
        ["Website", "Rebuilt in code", true]
      ], "Brandee Busch, Brand Design"));
    } else {
      inner.appendChild(el("p", "sheet-body-text", card.dataset.overview || (meta.desc + " The piece is explored here as a full page, so the artwork leads and the supporting notes follow below it.")));
      var figure = el("div", "sheet-figure");
      var figureArt = heroArtwork(card);
      if (figureArt) figure.appendChild(figureArt);
      inner.appendChild(figure);
      inner.appendChild(el("p", "sheet-statement", card.dataset.outcome || "Shipped as part of the lxmn stack — one object among many, brought to the front when selected."));
      inner.appendChild(figFooter([["Type", meta.kind || "Project"], ["Year", meta.year]], "Press ✕ or Esc to return to the stack."));
    }
    /* Link to the real Next.js case study page for this card. */
    if (card.dataset.opens) {
      var studyLink = document.createElement("p");
      studyLink.className = "sheet-body-text";
      var studyAnchor = document.createElement("a");
      studyAnchor.href = "/work/" + card.dataset.opens;
      studyAnchor.textContent = "Open full case study page";
      studyLink.appendChild(studyAnchor);
      inner.appendChild(studyLink);
    }
    return { inner: inner, heading: h1 };
  }

  /* Page transition: one fixed overlay expands from the card rectangle
     to the old centered detail framing. Only top/left/width/height
     animate on the overlay, so the artwork keeps its aspect ratio
     (object-fit: cover). The artwork area grows to the old hero height.
     The white sheet fills the rest. A backdrop fades in behind it.
     A real <video> node is moved into the overlay and back, so playback
     continues from the same time instead of restarting from a clone. */
  function heroFinalRect() {
    var mobile = window.innerWidth <= 640;
    var w = mobile ? window.innerWidth : Math.min(1000, window.innerWidth - 128);
    var top = mobile ? 35 : 24;
    var heroH = mobile ? w * 273.859 / 402 : w * 9 / 16;
    /* Mobile uses stable viewport height (svh) so the sheet does not
       resize when mobile browser chrome shows or hides. */
    var heightCss = mobile ? "calc(100svh - " + top + "px)" : (window.innerHeight - top) + "px";
    return { left: (window.innerWidth - w) / 2, top: top, width: w, heroHeight: heroH, height: window.innerHeight - top, heightCss: heightCss };
  }
  var movedVideo = null;
  var pageBackdrop = null;
  var pageCloseBtn = null;
  var pageGrabber = null;
  var pageScrim = null;
  function showPageChrome() {
    if (pageScrim) pageScrim.classList.add("is-visible");
    if (pageGrabber) pageGrabber.classList.add("is-visible");
  }
  function hidePageChrome() {
    if (pageScrim) pageScrim.classList.remove("is-visible");
    if (pageGrabber) pageGrabber.classList.remove("is-visible");
  }

  /* While the sheet is open, the background stack is inert and hidden
     from assistive tools. Blur first if focus is inside it. */
  var bgSilenced = [];
  function silenceBackground() {
    ["stage", "nav", "logoWrap"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.hasAttribute("inert")) return;
      if (document.activeElement && el.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
      bgSilenced.push(el);
    });
  }
  function restoreBackground() {
    bgSilenced.forEach(function (el) {
      el.removeAttribute("inert");
      el.removeAttribute("aria-hidden");
    });
    bgSilenced = [];
  }
  function restoreVideo() {
    if (!movedVideo) return;
    var saved = movedVideo;
    movedVideo = null;
    if (!saved.parent) return;
    if (saved.next && saved.next.parentNode === saved.parent) {
      saved.parent.insertBefore(saved.el, saved.next);
    } else {
      saved.parent.appendChild(saved.el);
    }
  }

  function openPage(card) {
    stopIdle();
    uiState = "opening";
    openCard = card;
    pageOpen = true;
    /* Esc during opening cancels this chain. closePage bumps the token. */
    var openToken = ++animToken;
    var startT = performance.now();
    var meta = cardMeta(card);
    var rect = card.getBoundingClientRect();
    var finalRect = heroFinalRect();
    var overlay = document.createElement("div");
    overlay.className = "page-overlay";
    function makeHeroArt() {
      if (meta.title === "Please") {
        var img = document.createElement("img");
        img.className = "media"; img.src = "figma/case/please-hero.png"; img.alt = "Please AI";
        img.decoding = "async"; img.draggable = false; img.fetchPriority = "high";
        return img;
      }
      return heroArtwork(card);
    }
    var hero = document.createElement("div"); hero.className = "page-hero";
    var video = card.querySelector(".face.front video") || card.querySelector("video");
    if (video) {
      movedVideo = { el: video, parent: video.parentNode, next: video.nextSibling };
      hero.appendChild(video);
    } else {
      var art = makeHeroArt();
      if (art) hero.appendChild(art);
    }
    var sheet = document.createElement("div"); sheet.className = "page-sheet";
    var built = buildSheet(card, meta);
    sheet.appendChild(built.inner);
    var closeBtn = document.createElement("button");
    closeBtn.type = "button"; closeBtn.className = "page-close-btn";
    var closeImg = document.createElement("img");
    closeImg.src = "figma/case/close.svg"; closeImg.alt = ""; closeImg.draggable = false;
    closeBtn.appendChild(closeImg);
    closeBtn.setAttribute("aria-label", "Close " + meta.title);
    closeBtn.addEventListener("click", function () { closePage(); });
    /* The button lives outside the scrolling overlay. CSS fixes it
       at the top right of the detail frame. */
    overlay.appendChild(hero);
    overlay.appendChild(sheet);
    /* Start exactly on the card rectangle, with a 16px radius. */
    overlay.style.left = rect.left + "px";
    overlay.style.top = rect.top + "px";
    overlay.style.width = rect.width + "px";
    overlay.style.height = rect.height + "px";
    overlay.style.borderRadius = "16px";
    overlay.style.boxShadow = "0 0 0 rgba(0, 0, 0, 0)";
    hero.style.height = rect.height + "px";
    var backdrop = document.createElement("div");
    backdrop.className = "page-backdrop";
    backdrop.style.opacity = "0";
    document.body.appendChild(backdrop);
    document.body.appendChild(overlay);
    document.body.appendChild(closeBtn);
    /* Mobile grabber (Figma 127:1690) and its top scrim (127:1689).
       CSS shows them only at mobile widths. */
    var scrim = document.createElement("div");
    scrim.className = "page-grabber-scrim";
    scrim.setAttribute("aria-hidden", "true");
    var grabber = document.createElement("button");
    grabber.type = "button";
    grabber.className = "page-grabber";
    grabber.setAttribute("aria-label", "Close " + meta.title);
    var pill = document.createElement("span");
    pill.className = "page-grabber-pill";
    grabber.appendChild(pill);
    attachGrabberDrag(grabber, overlay, backdrop);
    document.body.appendChild(scrim);
    document.body.appendChild(grabber);
    pageGrabber = grabber;
    pageScrim = scrim;
    /* Release the stack touch lock so the sheet can pan vertically. */
    document.body.classList.add("page-open");
    /* A backdrop tap closes at once, even during opening.
       A sheet tap during closing reopens at once. */
    backdrop.addEventListener("click", function () {
      if (uiState === "closing") reopenPage(); else closePage();
    });
    overlay.addEventListener("click", function () {
      if (uiState === "closing") reopenPage();
    });
    pageBackdrop = backdrop;
    pageCloseBtn = closeBtn;
    pageOverlay = overlay;
    silenceBackground();
    /* Hide the original card. The render loop keeps it hidden while
       openCard is set. */
    card.style.visibility = "hidden";
    if (reduced.matches) {
      /* Reduced motion: a 150ms fade replaces the expansion. */
      overlay.style.left = finalRect.left + "px";
      overlay.style.top = finalRect.top + "px";
      overlay.style.width = finalRect.width + "px";
      overlay.style.height = finalRect.heightCss;
      overlay.style.borderRadius = "30px 30px 0 0";
      overlay.style.boxShadow = "0 20px 60px rgba(0, 0, 0, .2)";
      overlay.style.opacity = "0";
      hero.style.height = finalRect.heroHeight + "px";
      overlay.classList.add("is-reduced");
      overlay.classList.add("is-live");
      closeBtn.classList.add("is-visible"); showPageChrome();
      void overlay.offsetWidth;
      overlay.style.opacity = "1";
      backdrop.style.opacity = "1";
      return wait(150).then(function () {
        if (pageOverlay !== overlay || openToken !== animToken) return;
        uiState = "open";
        /* Do not focus on touch screens. Mobile Safari can jump the
           scroll position on focus, even with preventScroll. */
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) built.heading.focus({ preventScroll: true });
      });
    }
    void overlay.offsetWidth;
    overlay.classList.add("is-expanded");
    overlay.style.left = finalRect.left + "px";
    overlay.style.top = finalRect.top + "px";
    overlay.style.width = finalRect.width + "px";
    overlay.style.height = finalRect.height + "px";
    overlay.style.borderRadius = "30px 30px 0 0";
    /* Shadow fades in over 80ms (see the overlay transition in CSS). */
    overlay.style.boxShadow = "0 20px 60px rgba(0, 0, 0, .2)";
    hero.style.height = finalRect.heroHeight + "px";
    backdrop.style.opacity = "1";
    /* At 460ms after the card starts opening (just after the 450ms
       expansion), fade in all text over 300ms and make the sheet live. */
    return wait(Math.max(0, 460 - (performance.now() - startT))).then(function () {
      if (pageOverlay !== overlay || openToken !== animToken) return;
      overlay.classList.add("is-live");
      closeBtn.classList.add("is-visible"); showPageChrome();
      return wait(300);
    }).then(function () {
      if (pageOverlay !== overlay || openToken !== animToken) return;
      uiState = "open";
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) built.heading.focus({ preventScroll: true });
    });
  }

  function closePage() {
    /* Esc or the close button during opening closes at once.
       The open chain sees a stale token and stops. */
    if ((uiState !== "open" && uiState !== "opening") || !pageOverlay) return Promise.resolve();
    animToken++;
    var closeToken = animToken;
    uiState = "closing";
    var overlay = pageOverlay, card = openCard;
    overlay._closeScrollTop = overlay.scrollTop;
    var hero = overlay.querySelector(".page-hero");
    function finishClose() {
      restoreVideo();
      if (pageOverlay === overlay) pageOverlay = null;
      openCard = null;
      pageOpen = false;
      overlay.remove();
      document.body.classList.remove("page-open");
      if (pageBackdrop) { pageBackdrop.remove(); pageBackdrop = null; }
      if (pageCloseBtn) { pageCloseBtn.remove(); pageCloseBtn = null; }
      if (pageGrabber) { pageGrabber.remove(); pageGrabber = null; }
      if (pageScrim) { pageScrim.remove(); pageScrim = null; }
      uiState = "idle";
      restoreBackground();
      if (card && card.isConnected && window.matchMedia("(hover: hover) and (pointer: fine)").matches) card.focus({ preventScroll: true });
    }
    if (pageBackdrop) pageBackdrop.style.opacity = "0";
    if (pageCloseBtn) pageCloseBtn.classList.remove("is-visible");
    hidePageChrome();
    if (reduced.matches) {
      overlay.classList.remove("is-live");
      overlay.style.opacity = "0";
      return wait(150).then(function () { if (closeToken === animToken) finishClose(); });
    }
    /* Fade the text out over 160ms, scroll to the top, then shrink
       the same overlay back to the card rectangle over 550ms.
       The slower shrink is inline so opening stays at 350ms. */
    overlay.classList.remove("is-live");
    overlay.classList.add("is-closing");
    return wait(160).then(function () {
      if (closeToken !== animToken) return;
      overlay.scrollTop = 0;
      var rect = card.getBoundingClientRect();
      overlay.classList.remove("is-expanded");
      overlay.style.transition = "top 0.55s cubic-bezier(0.16, 1, 0.3, 1), left 0.55s cubic-bezier(0.16, 1, 0.3, 1), width 0.55s cubic-bezier(0.16, 1, 0.3, 1), height 0.55s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.55s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.08s ease";
      overlay.style.left = rect.left + "px";
      overlay.style.top = rect.top + "px";
      overlay.style.width = rect.width + "px";
      overlay.style.height = rect.height + "px";
      overlay.style.borderRadius = "16px";
      overlay.style.boxShadow = "0 0 0 rgba(0, 0, 0, 0)";
      if (hero) {
        hero.style.transition = "height 0.55s cubic-bezier(0.16, 1, 0.3, 1)";
        hero.style.height = rect.height + "px";
      }
      return wait(550);
    }).then(function () { if (closeToken === animToken) finishClose(); });
  }

  /* A tap during closing reverses the sheet at once. CSS geometry
     transitions animate back from the current rendered position. */
  function reopenPage() {
    if (uiState !== "closing" || !pageOverlay) return;
    animToken++;
    var token = animToken;
    uiState = "opening";
    var overlay = pageOverlay;
    var hero = overlay.querySelector(".page-hero");
    overlay.classList.remove("is-closing");
    if (reduced.matches) {
      overlay.classList.add("is-live");
      overlay.style.opacity = "1";
      if (pageBackdrop) pageBackdrop.style.opacity = "1";
      if (pageCloseBtn) pageCloseBtn.classList.add("is-visible"); showPageChrome();
      uiState = "open";
      return;
    }
    var finalRect = heroFinalRect();
    /* Drop the slow close transitions. Re-expansion uses the base timing. */
    overlay.style.transition = "";
    if (hero) hero.style.transition = "";
    overlay.classList.add("is-expanded");
    overlay.style.left = finalRect.left + "px";
    overlay.style.top = finalRect.top + "px";
    overlay.style.width = finalRect.width + "px";
    overlay.style.height = finalRect.height + "px";
    overlay.style.borderRadius = "30px 30px 0 0";
    overlay.style.boxShadow = "0 20px 60px rgba(0, 0, 0, .2)";
    if (hero) hero.style.height = finalRect.heroHeight + "px";
    if (pageBackdrop) pageBackdrop.style.opacity = "1";
    if (pageCloseBtn) pageCloseBtn.classList.add("is-visible"); showPageChrome();
    wait(450).then(function () {
      if (token !== animToken || pageOverlay !== overlay) return;
      overlay.classList.add("is-live");
      overlay.scrollTop = overlay._closeScrollTop || 0;
      uiState = "open";
    });
  }

  /* Mobile grabber drag: the sheet follows the finger down.
     Release past the threshold dismisses the sheet. A short drag
     snaps back. A tap (no drag) activates the button and closes. */
  function attachGrabberDrag(grabber, overlay, backdrop) {
    var startY = 0, lastY = 0, lastT = 0, dy = 0, velocity = 0;
    var active = false, moved = false, snapTimer = null;
    function snapBack() {
      if (reduced.matches) {
        overlay.style.transform = "";
        overlay.style.transition = "";
        grabber.style.transform = "";
        grabber.style.transition = "";
        if (pageScrim) pageScrim.style.opacity = "";
        backdrop.style.opacity = "1";
        return;
      }
      overlay.style.transition = "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)";
      overlay.style.transform = "translate3d(0px, 0px, 0px)";
      /* The pill and scrim ride with the sheet, never outside it. */
      grabber.style.transition = "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)";
      grabber.style.transform = "translateX(-50%) translate3d(0px, 0px, 0px)";
      if (pageScrim) pageScrim.style.opacity = "";
      backdrop.style.opacity = "1";
      clearTimeout(snapTimer);
      snapTimer = setTimeout(function () {
        overlay.style.transform = "";
        overlay.style.transition = "";
        grabber.style.transform = "";
        grabber.style.transition = "";
      }, 260);
    }
    grabber.addEventListener("pointerdown", function (e) {
      if (uiState !== "open" && uiState !== "opening") return;
      clearTimeout(snapTimer);
      active = true; moved = false; dy = 0; velocity = 0;
      startY = lastY = e.clientY;
      lastT = performance.now();
      grabber.classList.add("is-dragging");
      overlay.style.transition = "none";
      grabber.style.transition = "none";
      try { grabber.setPointerCapture(e.pointerId); } catch (err) {}
    });
    grabber.addEventListener("pointermove", function (e) {
      if (!active) return;
      var now = performance.now();
      dy = Math.max(0, e.clientY - startY);
      if (dy > 8) moved = true;
      if (now > lastT) velocity = (e.clientY - lastY) / (now - lastT);
      lastY = e.clientY;
      lastT = now;
      if (!reduced.matches) {
        overlay.style.transform = "translate3d(0px, " + dy + "px, 0px)";
        grabber.style.transform = "translateX(-50%) translate3d(0px, " + dy + "px, 0px)";
        if (pageScrim) pageScrim.style.opacity = String(1 - Math.min(dy / 150, 1));
        backdrop.style.opacity = String(1 - Math.min(dy / 400, 0.6));
      }
    });
    function release(cancelled) {
      if (!active) return;
      active = false;
      grabber.classList.remove("is-dragging");
      var dismiss = !cancelled && (dy > 80 || (dy > 24 && velocity > 0.45));
      if (dismiss) {
        if (!reduced.matches) {
          /* Fold the drag offset into top so the rendered position
             does not jump when closePage starts the shrink. */
          overlay.style.top = ((parseFloat(overlay.style.top) || 0) + dy) + "px";
          overlay.style.transform = "";
          overlay.style.transition = "";
          grabber.style.transform = "";
          grabber.style.transition = "";
          if (pageScrim) pageScrim.style.opacity = "";
        }
        closePage();
      } else {
        snapBack();
      }
      dy = 0;
      velocity = 0;
    }
    grabber.addEventListener("pointerup", function () { release(false); });
    grabber.addEventListener("pointercancel", function () { release(true); });
    grabber.addEventListener("click", function () {
      if (moved) { moved = false; return; }
      closePage();
    });
  }

  function activateCard(card) {
    if (pageOverlay || uiState === "open" || uiState === "closing") return Promise.resolve();
    /* A tap during a tab switch finishes that switch at once. */
    if (switchAnim) finishSwitchNow();
    if (list.indexOf(card) < 0) return Promise.resolve();
    if (flippingCard) {
      /* Second tap on a flipping card closes the flip at once.
         A tap on another card cancels the flip and acts on the new card. */
      var wasFlipping = flippingCard;
      var wasToBack = flippingToBack;
      cancelCardAnim();
      if (card === wasFlipping && wasToBack) return Promise.resolve();
      return revealCard(card);
    }
    if (uiState === "travelling") {
      /* Retarget the travel at once. The old chain sees a stale
         token and stops instead of opening the old card. */
      cancelCardAnim();
      return revealCard(card);
    }
    if (flippedCard) {
      var was = flippedCard;
      var unflip = flipTo(was, false);
      return unflip.then(function () {
        if (unflip._animToken !== animToken) return null;
        if (card === was) return null;
        return revealCard(card);
      });
    }
    return revealCard(card);
  }
  function revealCard(card) {
    if (list.indexOf(card) !== frontIndex()) {
      var token = animToken;
      return travelTo(card).then(function () {
        if (token !== animToken) return null;
        return revealFront(card);
      });
    }
    return revealFront(card);
  }
  function revealFront(card) {
    if (card.dataset.reveal === "page") return openPage(card);
    return flipTo(card, true);
  }

  /* Arrow keys only change goal, by one whole card. */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowRight" &&
        e.key !== "ArrowUp" && e.key !== "ArrowLeft") return;
    if (pageOverlay || uiState === "opening" || uiState === "closing") return;
    e.preventDefault();
    /* An arrow interrupts a tab switch, travel, or flip at once. */
    if (switchAnim) finishSwitchNow();
    if (flippingCard || flippedCard || uiState === "travelling") cancelCardAnim();
    goal += (e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : -1;
    lastInput = performance.now();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (uiState === "open" || uiState === "opening") closePage();
    else if (isBusy() || flippedCard) cancelCardAnim();
  });

  /* Focus trap while the sheet is open. Background is inert, and Tab
     cycles only through the sheet chrome controls. */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !pageOverlay) return;
    var focusables = Array.prototype.slice
      .call(pageOverlay.querySelectorAll("a[href], button:not([disabled])"))
      .filter(function (el) { return el.getClientRects().length > 0; });
    if (pageCloseBtn && pageCloseBtn.classList.contains("is-visible")) focusables.push(pageCloseBtn);
    if (pageGrabber && pageGrabber.classList.contains("is-visible")) focusables.push(pageGrabber);
    if (!focusables.length) { e.preventDefault(); return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    } else if (focusables.indexOf(document.activeElement) < 0) {
      e.preventDefault();
      first.focus();
    }
  });

  function frame(now) {
    var dt = Math.max(0, Math.min((now - lastFrame) / 1000, 1 / 30));
    lastFrame = now;
    var dtms = dt > 0 ? dt * 1000 : 16.667;

    /* While the case study is open, the stack behind it is hidden.
       Park the render loop. Rewriting every card transform each frame
       competes with the sheet scroll on mobile and drops frames. */
    if (pageOverlay) {
      progress = goal;
      velocity = 0;
      requestAnimationFrame(frame);
      return;
    }

    var prevProgress = progress;

    if (switchAnim) {
      lastInput = now;
    }
    if (canIdle(now)) {
      goal -= 1;
      idleHoldUntil = now + 1500;
    }

    /* This spring is the only code that changes progress. */
    if (reduced.matches) {
      progress = goal;
      velocity = 0;
    } else {
      var x = progress - goal;
      var k = Math.exp(-OMEGA * dt);
      var t = (velocity + OMEGA * x) * dt;
      velocity = (velocity - OMEGA * t) * k;
      progress = goal + (x + t) * k;
      if (Math.abs(progress - goal) < 0.001 && Math.abs(velocity) < 0.01) {
        progress = goal;
        velocity = 0;
      }
    }
    /* Resolve card travel at visual arrival, not at the exact spring
       snap. The strict snap added a dead tail of about 0.5s where the
       card already looked at the front but flip/open had not started. */
    if (travelResolve && Math.abs(progress - goal) < 0.03 && Math.abs(velocity) < 0.25) {
      progress = goal;
      velocity = 0;
      var travelDone = travelResolve;
      travelResolve = null;
      travelDone();
    }

    /* Normalised smoothed speed drives the logo smear. */
    var speed = Math.abs(progress - prevProgress) / (dtms / 1000); /* cards/sec */
    var rawV = Math.min(1, speed / 3);
    var vFactor = 1 - Math.pow(1 - 0.12, dtms / 16.667);
    v += (rawV - v) * vFactor;

    var moving = Math.abs(velocity) > 0.005 ||
      Math.abs(goal - progress) > 0.002 || v > 0.01;
    var mTarget = moving ? 1 : 0;
    if (reduced.matches) {
      m = mTarget;
    } else {
      m += (mTarget - m) * (1 - Math.exp(-dtms / 110)); /* ~300ms settle */
      if (Math.abs(mTarget - m) < 0.001) m = mTarget;
    }

    var depthK = 0.1;
    var frontIdx = frontIndex();

    for (var i = 0; i < list.length; i++) {
      var card = list[i];
      var d = wrapDepth(progress - i);
      var scale = 1 - depthK * d;
      var top = topAt(d);
      if (d < 0) {
        var refTop = topAt(Math.max(d + 1, -1));
        top += (vh - refTop) * clamp01(-d); /* slot-based, no (1-m): no rise-then-sink bobbing */
      }
      var opacity = d <= 5 ? 1 : d >= 6 ? 0 : 1 - (d - 5);
      var swY = 0, swBlur = 0, swScale = 1;
      if (switchAnim && switchAnim.phase === "leaving") {
        var leaveDur = reduced.matches ? 0 : 350;
        var et = leaveDur <= 0 ? 1 : Math.min(1, (now - switchAnim.start) / leaveDur);
        var distFront = (((i - switchAnim.front0) % N) + N) % N;
        var lt = clamp01(et * 1.4 - distFront * 0.08);
        lt = lt * lt * (3 - 2 * lt);
        opacity *= 1 - lt;
        swY = lt * 42 * u;
        swBlur = lt * 9 * u;
        swScale = 1 - 0.05 * lt;
      } else if (switchAnim && switchAnim.phase === "entering") {
        var depthDelay = d < 0 ? 5 : Math.min(5, d);
        var delayMs = reduced.matches ? 0 : (5 - depthDelay) * 50;
        var lt2 = reduced.matches ? 1 : clamp01((now - switchAnim.enterStart - delayMs) / 120);
        var ee = 1 - Math.pow(1 - lt2, 3);
        opacity *= ee;
        swY = -(1 - ee) * 44 * u;
        swBlur = (1 - ee) * 9 * u;
        swScale = 0.96 + 0.04 * ee;
      }
      /* Reference style format from the original site DOM:
         visible cards use translate3d(0px, Ypx, 0px) scale(S), --depth,
         pointer-events and z-index 15..10; off cards park at
         translate3d(0px, 180px, 0px) scale(0.425) with z-index 0. */
      var isOff = opacity <= 0;
      if (isOff) {
        card.style.transform = "translate3d(0px, " + Math.round(0.6 * cardH) + "px, 0px) scale(0.425)";
        card.style.zIndex = "0";
        card.style.setProperty("--depth", "0.00");
      } else {
        card.style.transform =
          "translate3d(0px, " + Number((top + swY).toFixed(2)) + "px, 0px) scale(" + Number((scale * swScale).toFixed(4)) + ")";
        card.style.zIndex = String(Math.max(0, Math.round(15 - d)));
        card.style.setProperty("--depth", (d - Math.round(d)).toFixed(2));
      }
      card.style.opacity = opacity;
      card.style.pointerEvents = isOff ? "none" : "auto";
      if (switchAnim) {
        card.style.filter = swBlur > 0.05 ? "blur(" + swBlur.toFixed(2) + "px)" : "";
      }
      card.style.visibility = isOff || card === openCard ? "hidden" : "visible";
      /* Reference class system: off = outside the visible stack,
         is-front = the current front card. See card-stack.css. */
      card.classList.toggle("off", isOff);
      card.classList.toggle("is-front", i === frontIdx);
    }

    if (frameRecording) {
      var entry = {
        t: now,
        progress: progress,
        vel: velocity,
        velocity: velocity,
        goal: goal,
        target: goal,
        cards: list.map(function (card, i) {
          var d = wrapDepth(progress - i);
          var scale = 1 - depthK * d;
          var top = topAt(d);
          if (d < 0) {
            var refTop = topAt(Math.max(d + 1, -1));
            top += (vh - refTop) * clamp01(-d); /* slot-based, no (1-m): no rise-then-sink bobbing */
          }
          var opacity = d <= 5 ? 1 : d >= 6 ? 0 : 1 - (d - 5);
          return { i: i, d: d, scale: scale, top: top, opacity: opacity };
        })
      };
      frameLog.push(entry);
    }

    pill.style.opacity = m.toFixed(3);

    /* Logo blur and smear effects are off. */

    requestAnimationFrame(frame);
  }
  /* Frame recorder for measuring the card curve against a reference animation.
     Call startFrameLog() / stopFrameLog() from the console, then
     getFrameLog() to export progress, velocity, goal and per-card depth/scale/top. */
  var frameLog = [], frameRecording = false;
  function startFrameLog() { frameLog = []; frameRecording = true; }
  function stopFrameLog() { frameRecording = false; }
  function getFrameLog() { return frameLog.slice(); }

  /* Read-only state handle for debugging and tests. */
  window.__infiniteStack = {
    get target() { return goal; },
    get goal() { return goal; },
    get progress() { return progress; },
    get vel() { return velocity; },
    get velocity() { return velocity; },
    get dragging() { return dragging; },
    get v() { return v; },
    get m() { return m; },
    get activeTab() { return activeTab; },
    get listLength() { return list.length; },
    get proxBlur() { return proxBlur; },
    get uiState() { return uiState; },
    get flipped() { return !!flippedCard; },
    get pageOpen() { return !!pageOverlay; },
    get switching() { return !!switchAnim; },
    get idle() { return false; },
    get idleHoldUntil() { return idleHoldUntil; },
    get switchPhase() { return switchAnim ? switchAnim.phase : null; },
    startFrameLog: startFrameLog,
    stopFrameLog: stopFrameLog,
    getFrameLog: getFrameLog
  };

  requestAnimationFrame(frame);
}
