/* Sadman Labib Chowdhury — Portfolio 2026 */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => window.innerWidth < 761;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     Certificates data
     --------------------------------------------------------- */
  const CERTS = [
    { img: "cert-4", t: "GKT102: General Knowledge for Teachers — Reading", o: "Saylor University", d: "Oct 2026" },
    { img: "cert-icip", t: "Introduction to Critical Infrastructure Protection", o: "OPSWAT Academy", d: "Jul 2026" },
    { img: "cert-cyber", t: "Cyber Hygiene Training", o: "The Asia Foundation × SAJIDA", d: "Jun 2026" },
    { img: "cert-gp", t: "Personal Branding in the AI Era", o: "Grameenphone Academy", d: "Jun 2026" },
    { img: "cert-photo", t: "Masterclass: Wildlife Photography & Storytelling", o: "Stamford Photographic Society", d: "Apr 2026" },
    { img: "cert-3", t: "Basics of Artificial Intelligence", o: "UniAthena × Cambridge Intl. Qualifications", d: "Mar 2026" },
    { img: "cert-claude", t: "Claude 101", o: "Anthropic", d: "2026" },
    { img: "cert-2", t: "Microsoft Office Starter Course", o: "10 Minute School", d: "Feb 2026" },
    { img: "cert-1", t: "Workplace Communication Essentials", o: "UNICEF / Passport to Earning", d: "Feb 2026" },
    { img: "cert-ielts", t: "IELTS Seminar", o: "Stamford University × FRS × Rotary", d: "May 2025" },
  ];

  const rail = $("#certsRail");
  rail.innerHTML = CERTS.map((c, i) => `
    <button class="cert" type="button" data-i="${i}" data-cursor="VIEW">
      <span class="cert__img">
        <img src="assets/certs/${c.img}-sm.jpg" alt="${c.t} certificate" loading="lazy" width="720" height="509">
        <span class="cert__n">${String(i + 1).padStart(2, "0")}</span>
      </span>
      <span class="cert__t">${c.t}</span>
      <span class="cert__m"><span>${c.o}</span><span>${c.d}</span></span>
    </button>`).join("");
  $("#certTotal").textContent = CERTS.length;

  /* ---------------------------------------------------------
     Text helpers: split words, fit lines
     --------------------------------------------------------- */
  $$(".split").forEach(el => {
    const words = el.innerHTML.trim().split(/\s+/);
    el.innerHTML = words.map(w => `<span class="w"><span>${w}</span></span>`).join(" ");
  });

  function fitText() {
    $$(".fit").forEach(el => {
      const inner = el.firstElementChild;
      el.style.fontSize = "10px";               // shrink first so the line can't widen its container
      const cs = getComputedStyle(el.parentElement);
      const avail = el.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = "100px";
      const w = inner.getBoundingClientRect().width;
      // 0.97 leaves room for the italic serif letter, which overhangs its box
      const scale = parseFloat(el.dataset.fit) || 0.97;   // data-fit="0.85" = fill 85% of the width
      if (w > 0 && avail > 0) el.style.fontSize = (100 * avail / w * scale) + "px";
    });
  }
  fitText();
  document.fonts && document.fonts.ready.then(fitText);

  /* ---------------------------------------------------------
     Media setup
     --------------------------------------------------------- */
  const music = $("#music");
  const gateVideo = $("#gateVideo");
  const reelVideo = $("#reelVideo");
  const lowData = (navigator.connection && navigator.connection.saveData) || false;
  gateVideo.src = "assets/gate-loop.mp4";   // tiny silent loop: the gate only shows it blurred
  reelVideo.src = (isSmall() || lowData) ? "assets/showreel-720.mp4" : "assets/showreel.mp4";
  const tryPlay = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); return p; };
  tryPlay(gateVideo);

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.stop();
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollTo = target => {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  /* ---------------------------------------------------------
     Loader / gate
     --------------------------------------------------------- */
  const gate = $("#gate");
  const gateCount = $("#gateCount");
  const enterBtn = $("#gateEnter");
  let shown = 0, target = 0;
  const tasks = [];
  const track = p => tasks.push(p);
  track(document.fonts ? document.fonts.ready : Promise.resolve());
  track(new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = "assets/portrait.jpg"; }));
  track(new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = "assets/showreel-poster.jpg"; }));
  track(new Promise(r => { music.addEventListener("canplaythrough", r, { once: true }); music.addEventListener("error", r, { once: true }); }));
  track(new Promise(r => { reelVideo.addEventListener("loadedmetadata", r, { once: true }); reelVideo.addEventListener("error", r, { once: true }); }));
  let done = 0;
  tasks.forEach(p => p.then(() => { done++; target = Math.round(done / tasks.length * 100); }));
  const cap = setTimeout(() => { target = 100; }, 3500);
  let gateReady = false, pendingEnter = false;
  const minTime = performance.now() + 1400;

  (function tick() {
    const ceiling = performance.now() < minTime ? Math.min(target, 92) : target;
    shown += (ceiling - shown) * 0.08 + (shown < ceiling ? 0.35 : 0);
    if (shown > ceiling) shown = ceiling;
    gateCount.textContent = String(Math.floor(shown)).padStart(3, "0");
    if (Math.floor(shown) >= 100) {
      clearTimeout(cap);
      gate.classList.add("is-ready");
      gateReady = true;
      enterBtn.disabled = false;
      enterBtn.focus({ preventScroll: true });
      if (pendingEnter) enter();
      return;
    }
    requestAnimationFrame(tick);
  })();

  /* ---------------------------------------------------------
     Sound state
     --------------------------------------------------------- */
  const soundBtn = $("#soundBtn");
  const soundTxt = $("#soundTxt");
  let soundOn = true;      // user preference for background music
  let reelLoud = false;    // reel playing with its own audio
  let fadeRaf = 0;
  let playerOpen = false; // a film is playing in the player overlay

  function fadeMusic(to, dur = 900, then) {
    cancelAnimationFrame(fadeRaf);
    const from = music.volume, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      try { music.volume = from + (to - from) * k; } catch (e) {}
      if (k < 1) fadeRaf = requestAnimationFrame(step); else if (then) then();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  function musicPlay() {
    if (!soundOn || reelLoud || playerOpen || document.hidden) return;
    tryPlay(music);
    fadeMusic(0.55, 1200);
  }
  function musicPause(fast) {
    fadeMusic(0, fast ? 250 : 700, () => music.pause());
  }
  function renderSound() {
    const on = soundOn || reelLoud;
    soundBtn.classList.toggle("is-off", !on);
    soundBtn.setAttribute("aria-pressed", String(on));
    soundTxt.textContent = on ? "SOUND" : "MUTED";
  }

  soundBtn.addEventListener("click", () => {
    if (reelLoud) { setReelLoud(false); soundOn = false; musicPause(true); }
    else {
      soundOn = !soundOn;
      if (soundOn) { music.volume = 0; tryPlay(music); fadeMusic(0.55, 800); } else musicPause(true);
    }
    renderSound();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { music.pause(); if (reelLoud) reelVideo.pause(); }
    else { if (reelLoud) tryPlay(reelVideo); else if (soundOn && !playerOpen) { tryPlay(music); fadeMusic(0.55, 800); } }
  });

  /* ---------------------------------------------------------
     Showreel
     --------------------------------------------------------- */
  const reelPlay = $("#reelPlay");
  const reelPlayTxt = $("#reelPlayTxt");
  const reelBar = $("#reelBar");
  let reelStarted = false;

  function setReelLoud(on) {
    reelLoud = on;
    if (on) {
      if (!reelStarted) { reelVideo.currentTime = 0; reelStarted = true; }
      reelVideo.muted = false;
      reelVideo.volume = 1;
      tryPlay(reelVideo);
      musicPause(true);
      reelPlayTxt.textContent = "MUTE REEL";
    } else {
      reelVideo.muted = true;
      reelPlayTxt.textContent = "PLAY WITH SOUND";
      musicPlay();
    }
    renderSound();
  }
  reelPlay.addEventListener("click", e => { e.stopPropagation(); setReelLoud(!reelLoud); });
  $("#reelBox").addEventListener("click", () => setReelLoud(!reelLoud));
  // fullscreen: real fullscreen on desktop/Android, native player on iPhone
  const reelFs = $("#reelFs");
  reelFs.addEventListener("click", e => {
    e.stopPropagation();
    const box = $("#reelBox");
    reelVideo.currentTime = 0; reelStarted = true;
    setReelLoud(true);
    if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
    else if (reelVideo.webkitEnterFullscreen) reelVideo.webkitEnterFullscreen();
  });
  const onFsChange = () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    $("#reelBox").classList.toggle("is-fs", !!fs);
    if (fs && hasGsap) gsap.set("#reelBox", { scale: 1 });
    if (!fs && hasGsap) ScrollTrigger.refresh();
  };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  reelVideo.addEventListener("webkitendfullscreen", () => setReelLoud(false));

  reelVideo.addEventListener("timeupdate", () => {
    if (reelVideo.duration) reelBar.style.width = (reelVideo.currentTime / reelVideo.duration * 100) + "%";
  });

  // play/pause reel when in view; drop back to music when it leaves
  const reelIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!document.body.classList.contains("is-in")) return;
      if (en.isIntersecting) tryPlay(reelVideo);
      else { reelVideo.pause(); if (reelLoud) setReelLoud(false); }
    });
  }, { threshold: 0.15 });
  reelIO.observe($("#reelBox"));

  /* ---------------------------------------------------------
     ENTER
     --------------------------------------------------------- */
  let entered = false, unlocked = false;
  // audio must be started synchronously inside a user gesture (iOS / Android / desktop)
  function unlockMedia() {
    if (unlocked) return;
    unlocked = true;
    try { music.volume = 0; } catch (e) {}
    tryPlay(music);
    reelVideo.muted = true;
    tryPlay(reelVideo);
  }
  function enter() {
    if (entered) return;
    entered = true;
    unlockMedia();
    fadeMusic(0.55, 1800);
    gate.classList.add("is-leaving");
    renderSound();

    const finish = () => {
      gate.remove();
      gateVideo.removeAttribute("src");
      reelVideo.pause();
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-in");
      if (lenis) lenis.start();
      if (hasGsap) ScrollTrigger.refresh();
      fitText();
    };

    if (hasGsap && !reduced) {
      const tl = gsap.timeline();
      tl.to(gate, { clipPath: "inset(0 0 100% 0)", duration: 1.2, ease: "expo.inOut" })
        .add(finish)
        .add(heroIntro(), "-=0.55");
    } else {
      gate.style.transition = "opacity .6s"; gate.style.opacity = 0;
      setTimeout(() => { finish(); $(".hero__frame").style.clipPath = "none"; }, 600);
    }
  }
  const gateAction = () => {
    if (entered) return;
    unlockMedia();
    if (gateReady) enter(); else pendingEnter = true;
  };
  gate.addEventListener("click", gateAction);
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !entered) { e.preventDefault(); gateAction(); } });

  /* ---------------------------------------------------------
     Clock
     --------------------------------------------------------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock(); setInterval(tickClock, 15000);

  /* ---------------------------------------------------------
     Menu
     --------------------------------------------------------- */
  const menuBtn = $("#menuBtn"), menuTxt = $("#menuTxt"), menu = $("#menu");
  const setMenu = open => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    menuTxt.textContent = open ? "CLOSE" : "MENU";
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  /* Email links: phones open the mail app (mailto). On desktop, mailto often does
     nothing without a configured mail client, so open a Gmail compose tab instead. */
  if (!matchMedia("(pointer: coarse)").matches) {
    $$('a[href^="mailto:"]').forEach(a => {
      const to = a.getAttribute("href").slice(7).split("?")[0];
      a.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + encodeURIComponent("Hello Sadman");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  $$("[data-scroll-to]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const wasOpen = document.body.classList.contains("menu-open");
    setMenu(false);
    setTimeout(() => scrollTo(a.getAttribute("data-scroll-to")), wasOpen ? 450 : 0);
  }));

  /* ---------------------------------------------------------
     Lightbox
     --------------------------------------------------------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbTitle = $("#lbTitle"), lbMeta = $("#lbMeta");
  let lbIndex = 0;
  const showCert = i => {
    lbIndex = (i + CERTS.length) % CERTS.length;
    const c = CERTS[lbIndex];
    lbImg.src = `assets/certs/${c.img}.jpg`;
    lbImg.alt = `${c.t} certificate`;
    lbTitle.textContent = c.t;
    lbMeta.textContent = `${c.o.toUpperCase()} — ${c.d.toUpperCase()}  ·  ${String(lbIndex + 1).padStart(2, "0")}/${String(CERTS.length).padStart(2, "0")}`;
  };
  const openLb = i => { showCert(i); lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); if (lenis) lenis.stop(); $("#lbClose").focus({ preventScroll: true }); };
  const closeLb = () => { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); if (lenis && !document.body.classList.contains("menu-open")) lenis.start(); };
  rail.addEventListener("click", e => { const b = e.target.closest(".cert"); if (b) openLb(+b.dataset.i); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => showCert(lbIndex - 1));
  $("#lbNext").addEventListener("click", () => showCert(lbIndex + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  let sx = 0;
  lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showCert(lbIndex + (dx < 0 ? 1 : -1)); });
  document.addEventListener("keydown", e => {
    if (lb.classList.contains("is-open")) {
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") showCert(lbIndex + 1);
      if (e.key === "ArrowLeft") showCert(lbIndex - 1);
    } else if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false);
  });

  /* ---------------------------------------------------------
     Film player (YouTube, privacy-enhanced embed)
     --------------------------------------------------------- */
  const player = $("#player"), playerFrame = $("#playerFrame"), playerTitle = $("#playerTitle"), playerLink = $("#playerLink");
  const openPlayer = (id, title) => {
    if (reelLoud) setReelLoud(false);
    playerOpen = true;
    reelVideo.pause();
    musicPause(true);
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    f.title = title;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    playerFrame.replaceChildren(f);
    playerTitle.textContent = title;
    playerLink.href = `https://youtu.be/${id}`;
    player.classList.add("is-open");
    player.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    $("#playerClose").focus({ preventScroll: true });
  };
  const closePlayer = () => {
    if (!playerOpen) return;
    playerOpen = false;
    player.classList.remove("is-open");
    player.setAttribute("aria-hidden", "true");
    setTimeout(() => { if (!playerOpen) playerFrame.replaceChildren(); }, 400);
    if (lenis && !document.body.classList.contains("menu-open")) lenis.start();
    musicPlay();
    renderSound();
  };
  $$(".film__poster").forEach(b => b.addEventListener("click", () => openPlayer(b.dataset.yt, b.dataset.title)));
  $("#playerClose").addEventListener("click", closePlayer);
  player.addEventListener("click", e => { if (e.target === player) closePlayer(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && playerOpen) closePlayer(); });

  /* ---------------------------------------------------------
     Cursor
     --------------------------------------------------------- */
  if (finePointer) {
    const cur = $("#cursor"), curLabel = $("#cursorLabel");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", e => {
      const big = e.target.closest("[data-cursor]");
      const link = e.target.closest("a, button");
      if (big) {
        let label = big.dataset.cursor;
        if (big.id === "reelBox") label = reelLoud ? "MUTE" : "SOUND";
        curLabel.textContent = label;
        cur.classList.add("is-big"); cur.classList.remove("is-link");
      } else if (link) { cur.classList.add("is-link"); cur.classList.remove("is-big"); }
      else cur.classList.remove("is-big", "is-link");
    });
  }

  /* ---------------------------------------------------------
     Animations (GSAP)
     --------------------------------------------------------- */
  function heroIntro() {
    if (!hasGsap) return () => {};
    const tl = gsap.timeline();
    tl.to(".hero__frame", { clipPath: "inset(0% 0 0 0 round 14px)", duration: 1.6, ease: "expo.out" }, 0)
      .fromTo(".hero__frame img", { scale: 1.25 }, { scale: 1, duration: 2, ease: "expo.out" }, 0)
      .to(".hero__name .line__in", { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.12 }, 0.15)
      .to(".hero .fade-in", { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, 0.5);
    return tl;
  }

  // counters show their real value when there is no animation
  const settleCounts = () => $$(".count").forEach(el => { el.textContent = parseFloat(el.dataset.to).toFixed(+el.dataset.dec || 0); });

  if (!hasGsap) {
    settleCounts();
    $(".hero__frame").style.clipPath = "none";
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (reduced) {
    settleCounts();
    gsap.set(".hero__frame", { clipPath: "none" });
    return;
  }

  // initial hero states (hidden under the gate)
  gsap.set(".hero__name .line__in", { yPercent: 110 });
  gsap.set(".hero .fade-in", { opacity: 0, y: 16 });

  // hero parallax
  gsap.to(".hero__portrait", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__name", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // split headlines
  $$(".split").forEach(el => {
    gsap.from(el.querySelectorAll(".w > span"), {
      yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 85%" }
    });
  });

  // paragraphs + labels
  $$(".reveal, .services .label, .about .label, .statement__body .label, .foot__cta .label").forEach(el => {
    gsap.from(el, { opacity: 0, y: 30, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  // meta rows
  gsap.from(".meta__row", { opacity: 0, y: 24, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: ".meta", start: "top 82%" } });
  $$(".count").forEach(el => {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => { el.textContent = o.v.toFixed(dec); } });
  });

  // highlight numbers
  gsap.from(".stat", { opacity: 0, y: 40, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: ".stats", start: "top 88%" } });

  // services + timeline rows
  ["svc", "tl__row"].forEach(cls => {
    $$("." + cls).forEach(el => gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } }));
  });

  const mm = gsap.matchMedia();

  // showreel grows to fill the screen
  mm.add("(min-width: 761px)", () => {
    gsap.fromTo("#reelBox", { scale: 0.52, borderRadius: 40 }, {
      scale: 1, borderRadius: 14, ease: "none",
      scrollTrigger: { trigger: "#reelStage", start: "top bottom", end: "center center", scrub: true }
    });
  });
  mm.add("(max-width: 760px)", () => {
    gsap.fromTo("#reelBox", { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "#reelStage", start: "top bottom", end: "center center", scrub: true } });
  });

  // films
  $$(".film").forEach(film => {
    const poster = film.querySelector(".film__poster");
    gsap.from(poster, { clipPath: "inset(18% 12% 18% 12% round 18px)", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: film, start: "top 82%" } });
    gsap.from(film.querySelectorAll(".film__info > *"), { opacity: 0, y: 34, duration: 1.1, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: film, start: "top 75%" } });
  });
  gsap.from(".films__intro .label", { opacity: 0, y: 30, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".films__intro", start: "top 90%" } });
  gsap.from(".channel", { opacity: 0, y: 60, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".channel", start: "top 92%" } });

  // stacked work cards
  const cards = $$(".card");
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.9, filter: "brightness(.4)", ease: "none",
      scrollTrigger: { trigger: next, start: "top 70%", end: "top 8%", scrub: true }
    });
  });

  // certificates: horizontal pinned scroll on desktop
  mm.add("(min-width: 761px)", () => {
    const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
    const tween = gsap.to(rail, {
      x: () => -distance(), ease: "none",
      scrollTrigger: { trigger: "#certsPin", start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    return () => tween.kill();
  });
  gsap.from(".cert", { opacity: 0, y: 60, duration: 1.1, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: "#certsRail", start: "top 88%" } });

  // marquee reacting to scroll velocity
  const mq = gsap.to("#marquee", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
  if (lenis) {
    lenis.on("scroll", ({ velocity }) => {
      const v = Math.max(-6, Math.min(6, velocity * 0.15));
      gsap.to(mq, { timeScale: 1 + Math.abs(v), duration: 0.3, overwrite: true });
    });
  }

  // footer name rise
  gsap.from(".foot__name .line__in", { yPercent: 100, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".foot__name", start: "top 95%" } });
  gsap.from(".foot__mail", { yPercent: 40, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".foot__mail", start: "top 90%" } });

  // keep everything aligned after resizes / font load
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { fitText(); ScrollTrigger.refresh(); }, 180); });
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
