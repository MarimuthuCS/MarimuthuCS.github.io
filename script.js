(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  // Intro
  requestAnimationFrame(() => document.body.classList.add("loaded"));

  // Year + live IST clock
  document.getElementById("yr").textContent = new Date().getFullYear();
  const clock = document.getElementById("clock");
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata", hour12: false });
  };
  tick(); setInterval(tick, 30000);

  // Mobile menu
  const nav = document.querySelector(".nav");
  const menuBtn = document.querySelector(".menu-btn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll(".nav-links a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  // Counters
  const fmt = n => n.toLocaleString("en-US");
  const countUp = el => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = fmt(target) + suffix; return; }
    const dur = 1800, t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(target * e)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Typewriter for AI card
  const typeOut = el => {
    const text = el.dataset.text;
    if (reduce) { el.textContent = text; return; }
    let i = 0;
    const go = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(go, 22 + Math.random() * 30); };
    setTimeout(go, 500);
  };

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      el.querySelectorAll("[data-count]").forEach(countUp);
      if (el.matches("[data-count]")) countUp(el);
      if (el.id === "queryCard") setTimeout(() => el.classList.add("run"), 400);
      el.querySelectorAll(".typing").forEach(typeOut);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".reveal").forEach((el, i) => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 4) * 80}ms`;
    io.observe(el);
  });

  if (!fine || reduce) return;

  // Cursor glow
  const glow = document.querySelector(".cursor-glow");
  let gx = -600, gy = -600, cx = gx, cy = gy;
  window.addEventListener("pointermove", e => { gx = e.clientX; gy = e.clientY; });
  const loop = () => {
    cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
    glow.style.left = cx + "px"; glow.style.top = cy + "px";
    requestAnimationFrame(loop);
  };
  loop();

  // Card spotlight
  document.querySelectorAll(".spot").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // Magnetic buttons
  document.querySelectorAll(".magnetic").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });

  // Portrait parallax tilt
  const visual = document.querySelector(".hero-visual");
  const card = document.getElementById("portrait");
  visual.addEventListener("pointermove", e => {
    const r = visual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  visual.addEventListener("pointerleave", () => { card.style.transform = ""; });
})();

// Scroll progress bar (runs for everyone, cheap)
(() => {
  const bar = document.querySelector(".progress");
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", update, { passive: true });
  update();
})();
