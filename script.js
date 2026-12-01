(() => {
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Instant entrance (no waiting screen) ---------- */
  document.querySelectorAll("[data-hero]").forEach((el, i) => {
    el.style.transitionDelay = 450 + i * 110 + "ms";
  });
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add("loaded")));
  const img = document.querySelector(".portrait");
  if (img && !img.complete) { img.addEventListener("load", start, { once: true }); setTimeout(start, 900); }
  else start();

  /* ---------- Split statements into words ---------- */
  document.querySelectorAll("[data-split]").forEach((el) => {
    let n = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--d", n++);
            w.appendChild(s); frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(el);
  });

  /* ---------- Reveal on scroll ---------- */
  const groups = new Map();
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    const p = el.parentElement; const k = groups.get(p) || 0; groups.set(p, k + 1);
    el.style.setProperty("--rd", Math.min(k, 5) * 90 + "ms");
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(count);
      if (e.target.dataset.count) count(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-reveal],[data-split]").forEach((el) => io.observe(el));

  /* ---------- Count up ---------- */
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = end.toLocaleString("en-US") + suf; return; }
    const t0 = performance.now(), dur = 1800;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 4)));
      el.textContent = v.toLocaleString("en-US") + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Scroll-driven: bar, header, cards, timeline ---------- */
  const bar = document.querySelector(".progress");
  const top = document.querySelector(".top");
  const hero = document.querySelector(".hero");
  const cards = [...document.querySelectorAll(".proj")];
  const tl = document.querySelector(".tl"), tlLine = document.querySelector(".tl-line i");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    top.classList.toggle("scrolled", y > hero.offsetHeight - 70);

    if (!reduce) {
      cards.forEach((c, i) => {
        const next = cards[i + 1]; const card = c.firstElementChild;
        if (!next) { card.style.setProperty("--s", 1); card.style.setProperty("--b", 1); return; }
        const a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
        const p = Math.min(Math.max(1 - (b.top - a.top) / a.height, 0), 1);
        card.style.setProperty("--s", (1 - p * 0.06).toFixed(4));
        card.style.setProperty("--b", (1 - p * 0.35).toFixed(3));
      });
    }
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.65 - r.top) / r.height, 0), 1);
      tlLine.style.setProperty("--p", p.toFixed(3));
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Active section in dock + top nav ---------- */
  const links = [...document.querySelectorAll('.dock a, .top-nav a')];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = "#" + e.target.id;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => secIO.observe(s));

  /* ---------- Subtle photo parallax (fine pointers) ---------- */
  const portrait = document.querySelector(".portrait");

  /* photo-only parallax: mouse on desktop, gentle drift on scroll */
  let mx = 0, my = 0, sy = 0;
  const paint = () => { portrait.style.translate = `${mx}px ${my + sy}px`; };
  if (!reduce && matchMedia("(pointer:fine)").matches) {
    hero.addEventListener("mousemove", (e) => {
      mx = (e.clientX / innerWidth - 0.5) * -14; my = (e.clientY / innerHeight - 0.5) * -8; paint();
    });
  }
  if (!reduce) addEventListener("scroll", () => {
    if (scrollY < innerHeight) { sy = scrollY * 0.12; paint(); }
  }, { passive: true });

  /* ---------- Scroll-lit statement ---------- */
  const scrubs = [...document.querySelectorAll("[data-scrub]")].map((el) => {
    const words = [];
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "sw"; w.textContent = part; words.push(w); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(el);
    return { el, words };
  });
  const scrubPaint = () => scrubs.forEach(({ el, words }) => {
    const r = el.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(Math.max((innerHeight * 0.88 - r.top) / (innerHeight * 0.5), 0), 1);
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("lit", i < lit));
  });
  addEventListener("scroll", () => requestAnimationFrame(scrubPaint), { passive: true });
  scrubPaint();

  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* ---------- Gold cursor ---------- */
  const cur = document.querySelector(".cursor");
  if (fine && cur && !reduce) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    let moving = false;
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(loop); else moving = false;
    };
    addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY; cur.classList.add("on");
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    });
    document.addEventListener("mouseleave", () => cur.classList.remove("on"));
    document.querySelectorAll("a, button, .proj-card, .stat").forEach((el) => {
      el.addEventListener("mouseenter", () => cur.classList.add("big"));
      el.addEventListener("mouseleave", () => cur.classList.remove("big"));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) document.querySelectorAll(".btn, .top-cta, .proj-link").forEach((b) => {
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    b.addEventListener("mouseleave", () => { b.style.translate = ""; });
  });

  /* ---------- Card spotlight ---------- */
  document.querySelectorAll(".proj-card").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  /* ---------- Gold sparkles in the hero ---------- */
  const cv = document.querySelector(".sparkles");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d"); let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), run = true;
    const size = () => { W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    const N = innerWidth < 760 ? 26 : 48;
    const pts = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, s: Math.random() * 0.25 + 0.06, t: Math.random() * 6.28 }));
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) requestAnimationFrame(draw); }).observe(cv);
    // pre-rendered glow sprite (much cheaper than canvas shadowBlur)
    const spr = document.createElement("canvas"); spr.width = spr.height = 32;
    const sg = spr.getContext("2d"), grd = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, "rgba(255,240,210,1)"); grd.addColorStop(0.18, "rgba(232,207,158,.9)");
    grd.addColorStop(0.45, "rgba(214,180,124,.25)"); grd.addColorStop(1, "rgba(214,180,124,0)");
    sg.fillStyle = grd; sg.fillRect(0, 0, 32, 32);
    let last = 0;
    function draw(t) {
      if (!run) return;
      requestAnimationFrame(draw);
      if (t - last < 33) return; // ~30fps is plenty for drifting dust
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.y -= (p.s * 3) / H; p.t += 0.04;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        ctx.globalAlpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(p.t));
        const d = p.r * 7, x = p.x * W + Math.sin(p.t * 0.5) * 8, y = p.y * H;
        ctx.drawImage(spr, x - d / 2, y - d / 2, d, d);
      }
    }
    requestAnimationFrame(draw);
  }

  /* ---------- Hero rotating word ---------- */
  const rot = document.querySelector(".rot");
  if (rot && !reduce) {
    const words = rot.dataset.words.split("|"), w = rot.querySelector(".rot-w");
    let k = 0;
    const fit = () => { rot.style.width = w.offsetWidth + "px"; };
    setTimeout(() => {
      fit();
      setInterval(() => {
        if (document.hidden) return;
        w.classList.add("out");
        setTimeout(() => {
          k = (k + 1) % words.length;
          w.innerHTML = words[k];
          w.classList.remove("out"); w.classList.add("pre");
          fit();
          void w.offsetWidth; // commit the "pre" position, then animate in
          w.classList.remove("pre");
        }, 420);
      }, 2600);
    }, 1800);
    addEventListener("resize", fit);
  }

  /* ---------- Section labels decode in ---------- */
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+<>/";
  const decode = (el) => {
    const node = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!node || reduce) return;
    const final = node.textContent, span = document.createElement("span");
    span.className = "scr"; node.replaceWith(span);
    const t0 = performance.now(), dur = 900;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1), done = Math.floor(p * final.length);
      span.textContent = final.split("").map((c, i) => (i < done || c === " " ? c : glyphs[(Math.random() * glyphs.length) | 0])).join("");
      if (p < 1) requestAnimationFrame(tick); else span.replaceWith(document.createTextNode(final));
    };
    requestAnimationFrame(tick);
  };
  const labIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { labIO.unobserve(e.target); setTimeout(() => decode(e.target), 150); }
  }), { threshold: 0.6 });
  document.querySelectorAll(".label").forEach((l) => labIO.observe(l));

  /* ---------- Marquee reacts to scroll speed ---------- */
  const marqAnims = [...document.querySelectorAll(".marquee-track")].flatMap((t) => t.getAnimations ? t.getAnimations() : []);
  if (marqAnims.length && !reduce) {
    let lastY = scrollY, boost = 0, decaying = false;
    const decay = () => {
      boost *= 0.92;
      marqAnims.forEach((a) => (a.playbackRate = 1 + boost));
      if (boost > 0.02) requestAnimationFrame(decay); else { boost = 0; marqAnims.forEach((a) => (a.playbackRate = 1)); decaying = false; }
    };
    addEventListener("scroll", () => {
      const v = Math.abs(scrollY - lastY); lastY = scrollY;
      boost = Math.min(Math.max(boost, v / 40), 0.6);
      if (!decaying) { decaying = true; requestAnimationFrame(decay); }
    }, { passive: true });
  }

  /* ---------- Back-to-top progress ring ---------- */
  const ring = document.querySelector(".ring-top");
  if (ring) {
    const upRing = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      ring.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(3) : 0);
      ring.classList.toggle("show", scrollY > innerHeight * 0.8);
    };
    addEventListener("scroll", () => requestAnimationFrame(upRing), { passive: true });
    upRing();
  }

  /* ---------- Copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const t = b.querySelector(".copy-t"), txt = b.dataset.copy;
    try { await navigator.clipboard.writeText(txt); }
    catch { const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    b.classList.add("done", "pop"); t.textContent = "Copied ✓";
    setTimeout(() => { b.classList.remove("done", "pop"); t.textContent = "Copy email"; }, 2200);
  }));

  /* ---------- Clock + year ---------- */
  const clock = document.getElementById("clock");
  const upd = () => { clock.textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }); };
  upd(); setInterval(upd, 30000);
  document.getElementById("yr").textContent = new Date().getFullYear();
})();
