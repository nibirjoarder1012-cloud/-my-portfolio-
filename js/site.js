/* Public website: sob section content theke render hoy */
(() => {
  const $ = s => document.querySelector(s);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* javascript: er moto unsafe link block */
  const safeUrl = u => {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return "";
    if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) && !/\.(pdf|html?|png|jpe?g|webp|docx?)$/i.test(u)) return "https://" + u;
    return u;
  };
  const br = t => esc(t).replace(/\n/g, "<br>");
  const words = t => String(t).split(/\s+/).filter(Boolean).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
  const sec = (id, h, body) => `<section class="sec" id="${id}"><div class="wrap"><h2 class="sp">${words(h)}</h2>${body}</div></section>`;
  const lnk = (u, t, c = "") => { u = safeUrl(u); return `<a class="pill btn ${c}${u ? "" : " off"}" ${u ? `href="${esc(u)}" target="_blank" rel="noopener"` : ""}>${t}</a>`; };

  const list = t => String(t || "").split(/[,·]/).map(s => s.trim()).filter(Boolean);
  const tagsOf = p => list(p.tags).length ? list(p.tags) : list(p.category);
  const host = u => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const proj = (p, i) => `<article class="proj${i % 2 ? " rev" : ""}" data-tags="${esc(JSON.stringify(tagsOf(p)))}"><div class="shotw rv"><div class="bar"><u></u><u></u><u></u><span>${p.url ? esc(host(p.url)) : "cover image"}</span></div><div class="mock${p.featured ? " bl" : ""}${p.image ? " has" : ""}">${p.image ? `<img data-src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="art"><s></s><s></s><s></s></div>`}</div>${safeUrl(p.url) ? `<a class="visit" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">Visit site ↗</a>` : ""}</div><div class="info rv" style="--d:.15s"><div class="meta"><span>${String(i + 1).padStart(2, "0")} · ${esc(p.category)}</span><span>${p.url ? esc(host(p.url)) : ""}</span></div><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${list(p.tags).length ? `<div class="techs">${list(p.tags).map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}<div class="btns">${lnk(p.url, "Visit site", "b")}${p.github ? lnk(p.github, "GitHub") : ""}${lnk(p.caseStudy, "Case study")}</div></div></article>`;

  /* phone e swipe card + filter; desktop e ager layout */
  const showcase = items => {
    if (!items.length) return "";
    const tags = [...new Set(items.flatMap(tagsOf))];
    return `<div class="showcase">${tags.length > 1 ? `<div class="filters">${["All", ...tags].map((t, i) => `<button type="button" aria-pressed="${!i}" data-f="${i ? esc(t) : ""}">${esc(t)}</button>`).join("")}</div>` : ""}<div class="track">${items.map(proj).join("")}</div><p class="count" aria-live="polite"></p></div>`;
  };

  function wireShowcase(box) {
    const track = box.querySelector(".track"), count = box.querySelector(".count");
    const cards = [...track.children];
    const visible = () => cards.filter(c => !c.hidden);
    /* majher card boro, pasher gulo chhoto */
    const focus = v => {
      const on = matchMedia("(max-width:820px)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches;
      const max = track.scrollWidth - track.clientWidth;
      const step = v.length > 1 ? v[1].offsetLeft - v[0].offsetLeft : 1;
      v.forEach(c => {
        const d = on ? Math.min(1, Math.abs(track.scrollLeft - Math.min(c.offsetLeft - 24, max)) / (step || 1)) : 0;
        c.style.scale = on ? String(1 - d * .08) : "";
        c.style.opacity = on ? String(1 - d * .45) : "";
      });
    };
    const update = () => {
      const v = visible();
      if (!v.length) return;
      focus(v);
      const step = v.length > 1 ? v[1].offsetLeft - v[0].offsetLeft : 1;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const i = atEnd && track.scrollLeft > 0 ? v.length - 1 : Math.min(v.length - 1, Math.round(track.scrollLeft / (step || 1)));
      count.textContent = v.length > 1 ? `${i + 1} / ${v.length}  · swipe →` : "";
    };
    box.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
      box.querySelectorAll(".filters button").forEach(o => o.setAttribute("aria-pressed", o === b));
      cards.forEach(c => (c.hidden = !!b.dataset.f && !JSON.parse(c.dataset.tags).includes(b.dataset.f)));
      visible().forEach(c => c.querySelectorAll(".rv").forEach(n => n.classList.add("in")));
      track.scrollLeft = 0;
      update();
    });
    let tick = 0;
    track.addEventListener("scroll", () => {
      if (!tick) tick = requestAnimationFrame(() => { tick = 0; update(); });
    }, { passive: true, signal: renderController.signal });
    addEventListener("resize", update, { signal: renderController.signal });
    update();
  }

  /* Lab er terminal: "$" diye shuru line gulo type hoy */
  const terminal = lines => lines.length ? `<div class="term rv" role="img" aria-label="${esc(lines.join(". "))}"><div class="bar"><u></u><u></u><u></u><span>terminal</span></div><div class="tbody" aria-hidden="true">${lines.map(l => `<p class="${l.startsWith("$") ? "cmd" : "out"}" data-t="${esc(l)}"><span></span><span class="rest">${esc(l)}</span></p>`).join("")}</div></div>` : "";

  function typeTerminal() {
    const term = $(".term");
    if (!term) return;
    const lines = [...term.querySelectorAll("p")];
    const show = (p, n) => { p.firstChild.textContent = p.dataset.t.slice(0, n); p.lastChild.textContent = p.dataset.t.slice(n); };
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return lines.forEach(p => show(p, p.dataset.t.length));
    let i = 0, n = 0;
    const step = () => {
      const p = lines[i];
      if (!p) return;
      const cmd = p.classList.contains("cmd");
      n = cmd ? n + 1 : p.dataset.t.length;
      lines.forEach(l => l.classList.toggle("cur", l === p));
      show(p, n);
      const done = n >= p.dataset.t.length;
      if (done) { i++; n = 0; }
      if (i < lines.length) terminalTimer = setTimeout(step, done ? 420 : 55);
    };
    terminalObserver = new IntersectionObserver((es, o) => {
      if (es[0].isIntersecting) { o.disconnect(); terminalObserver = null; terminalTimer = setTimeout(step, 400); }
    }, { threshold: .5 });
    terminalObserver.observe(term);
  }

  /* About: scroll er sathe word kalo hoy */
  function scrubLead() {
    const words = document.querySelectorAll(".lead .sw");
    if (!words.length) return;
    const lead = words[0].parentElement;
    let tick = 0;
    const paint = () => {
      const r = lead.getBoundingClientRect();
      const p = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : (innerHeight * .85 - r.top) / (r.height + innerHeight * .3);
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("lit", i < n));
    };
    addEventListener("scroll", () => {
      if (!tick) tick = requestAnimationFrame(() => { tick = 0; paint(); });
    }, { passive: true, signal: renderController.signal });
    addEventListener("resize", paint, { signal: renderController.signal });
    paint();
  }

  /* WhatsApp field e sudhu number dileo cholbe */
  const waUrl = v => /^\+?[\d\s()-]{8,}$/.test(String(v).trim()) ? "https://wa.me/" + String(v).replace(/\D/g, "") : safeUrl(v);

  function fab(K) {
    const items = [["WhatsApp", "whatsapp", waUrl(K.whatsapp)], ["Instagram", "instagram", safeUrl(K.instagram)], ["Facebook", "facebook", safeUrl(K.facebook)], ["LinkedIn", "linkedin", safeUrl(K.linkedin)], ["GitHub", "github", safeUrl(K.github)], ["Email", "email", K.email ? "mailto:" + K.email : ""]]
      .filter(x => x[2] || window.PREVIEW_SOCIAL);
    const box = $("#fab"), btn = $("#fabBtn");
    box.hidden = !items.length;
    $("#fabList").innerHTML = items.map(([name, icon, u], i) => `<li style="--i:${items.length - 1 - i}"><a ${u ? `href="${esc(u)}" target="_blank" rel="noopener"` : `class="empty-link"`}><span>${name}${u ? "" : " (link din)"}</span><i class="s-${icon}">${icon === "email" ? "@" : ""}</i></a></li>`).join("");
    const set = open => { box.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); };
    btn.onclick = () => set(!box.classList.contains("open"));
    $("#fabList").onclick = () => set(false);
    document.addEventListener("click", e => { if (!box.contains(e.target)) set(false); }, { signal: renderController.signal });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); }, { signal: renderController.signal });
    const up = $("#totop");
    up.onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    const toggle = () => up.classList.toggle("show", $("#top").getBoundingClientRect().bottom < 0);
    addEventListener("scroll", toggle, { passive: true, signal: renderController.signal });
    toggle();
  }

  /* floating label er position (original design) */
  const POS = [
    ["left:6%;top:6%;--d:.35s;--b:1px", 0], ["left:13%;top:38%;--d:.42s;--o:.7", 0], ["left:20%;top:62%;--d:.49s;--o:.45", 0],
    ["left:3%;top:74%;--d:.56s;--b:1.5px", 1], ["left:30%;top:86%;--d:.63s;--b:1px;--o:.4", 1], ["right:7%;top:12%;--d:.7s;--b:1px;--o:.4", 0],
    ["right:19%;top:34%;--d:.77s;--o:.7", 0], ["right:5%;top:50%;--d:.84s;--b:1.5px", 1], ["right:21%;top:70%;--d:.91s;--o:.45", 0],
    ["right:10%;top:84%;--d:.98s;--b:1px;--o:.4", 1], ["left:42%;top:2%;--d:1.05s;--b:2px;--o:.3", 1]
  ];

  const ORDER = ["process", "work", "skills", "lab", "growth", "contact"];
  let renderController, revealObserver, mediaObserver, terminalObserver, terminalTimer, lastHeroJSON, heroJob = 0;

  function setLabelOrigins() {
    const figure = $("#figure").getBoundingClientRect();
    const originX = figure.left + figure.width / 2;
    const originY = figure.top + figure.height * .45;
    const labels = [...document.querySelectorAll("#labels .lbl.f")];
    labels.forEach(label => { label.style.animation = "none"; });
    const rects = labels.map(label => label.getBoundingClientRect());
    labels.forEach((label, i) => {
      const rect = rects[i];
      label.style.setProperty("--launch-x", `${originX - rect.left - rect.width / 2}px`);
      label.style.setProperty("--launch-y", `${originY - rect.top - rect.height / 2}px`);
      label.style.animation = "";
    });
  }

  function scheduleHero(hero) {
    const job = ++heroJob;
    requestAnimationFrame(() => {
      const draw = () => { if (job === heroJob) Hero.render(hero); };
      if ("requestIdleCallback" in window) requestIdleCallback(draw, { timeout: 500 });
      else setTimeout(draw, 0);
    });
  }

  function render(C) {
    if (renderController) renderController.abort();
    if (revealObserver) revealObserver.disconnect();
    if (mediaObserver) mediaObserver.disconnect();
    if (terminalObserver) terminalObserver.disconnect();
    clearTimeout(terminalTimer);
    renderController = new AbortController();
    const S = C.sections, H = C.hero, K = C.contact, F = C.footer;
    document.title = C.site.title;
    $('meta[name="description"]').content = C.site.description;
    $("#logoText").textContent = C.site.logo;
    $("#logo").setAttribute("aria-label", C.site.logo + ", home");

    /* nav order original er moto */
    const navLinks = ["process", "work", "skills", "lab", "growth", "contact"].filter(id => S[id].show);
    $("#nav").innerHTML = navLinks.map(id => `<a href="#${id}">${esc(S[id].nav)}</a>`).join("");
    $("#email").textContent = K.email;

    $("#h1").innerHTML = `<span class="rise" style="--d:.15s">${esc(H.line1)}</span><span class="l2 rise" style="--d:.4s">${esc(H.line2)}</span>`;
    $("#sub").textContent = H.sub;
    $("#sub").classList.add("rise"); $("#sub").style.setProperty("--d", ".85s");
    $("#labels").innerHTML = H.labels.slice(0, POS.length).map((t, i) => `<span class="lbl f${POS[i][1] ? " x" : ""}" style="${POS[i][0]}">${esc(t)}</span>`).join("");
    setLabelOrigins();
    $("#sign").textContent = H.signature;
    $("#hi").hidden = !H.hi;
    $("#hi").innerHTML = `${esc(H.hi)}<i aria-hidden="true">👋</i>`;
    const heroJSON = JSON.stringify(H);
    const needsHeroRender = heroJSON !== lastHeroJSON;
    if (needsHeroRender) lastHeroJSON = heroJSON;
    const N = C.now, nb = $("#now");
    nb.hidden = !(N.show && N.title);
    nb.innerHTML = `<span class="dot" aria-hidden="true"></span><span class="nowtext"><small>${esc(N.label)}</small><b>${esc(N.title)}</b> ${esc(N.text)}</span><span class="go" aria-hidden="true">↗</span>`;
    const nu = safeUrl(N.url);
    nu ? nb.setAttribute("href", nu) : nb.removeAttribute("href");

    const body = {
      process: () => `<div class="about"><p class="lead rv">${C.about.lead.split(/(\s+)/).map(w => /\S/.test(w) ? `<span class="sw">${esc(w)}</span>` : esc(w)).join("")}</p><div class="facts">${C.about.facts.map((f, i) => `<div class="card rv" style="--d:${i * .1}s"><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div>`).join("")}</div></div>`,
      skills: () => C.skills.map(c => `<div class="cat rv"><h3>${esc(c.name)}</h3><div class="chips">${(c.items || []).map((s, i) => `<span class="pill chip" style="--i:${i}"><b>${esc(s.icon)}</b>${esc(s.name)}${s.learning ? "<em>learning</em>" : ""}</span>`).join("")}</div></div>`).join(""),
      work: () => showcase(C.web) + (C.apps.length ? `<h2 class="sp" style="margin-top:clamp(40px,6vw,90px)">${words(C.appsHeading)}</h2>` + showcase(C.apps) : ""),
      lab: () => `<div class="lab"><div>${C.lab.map(l => `<div class="row rv"><b>${esc(l.title)}</b><span class="st">${esc(l.status)}</span><p>${esc([l.category, l.desc].filter(Boolean).join(" · "))}</p></div>`).join("")}</div><div class="side">${terminal(C.terminal)}<svg class="rv" viewBox="0 0 260 300" fill="none" stroke="#3155ff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path class="dr" d="M30 40L130 90L220 50L190 170L90 200L130 90M90 200L50 270M190 170L230 260"/><g fill="#fff"><circle cx="30" cy="40" r="8"/><circle cx="130" cy="90" r="8"/><circle cx="220" cy="50" r="8"/><circle cx="190" cy="170" r="8"/><circle cx="90" cy="200" r="8"/><circle cx="50" cy="270" r="8"/><circle cx="230" cy="260" r="8"/></g></svg></div></div>`,
      growth: () => `<div class="tl" id="tl"><div class="fill"></div>${C.timeline.map(t => `<div class="ti"><b>${esc(t.title)}</b><span class="st">${esc(t.status)}</span><p>${esc(t.desc)}</p></div>`).join("")}</div>`,
      contact: () => `<div class="cta"><div class="rv"><a class="pill mail" href="mailto:${esc(K.email)}" style="display:inline-flex;transform:rotate(-1deg);padding:14px 24px;max-width:100%;overflow-wrap:anywhere">${esc(K.email)}</a><div class="links">${lnk(K.github, "GitHub")}${lnk(K.linkedin, "LinkedIn")}${K.facebook ? lnk(K.facebook, "Facebook") : ""}${lnk(K.resume, "Resume", "b")}</div></div><form class="rv" id="cf" style="--d:.15s"><input name="name" placeholder="Your name" maxlength="100" required><input name="email" type="email" placeholder="Your email" maxlength="200" required><textarea name="message" rows="5" placeholder="What are we building?" maxlength="3000" required></textarea><button class="pill btn b" style="cursor:pointer;border-radius:999px">Send message</button><p class="fnote" id="fnote" role="status"></p></form></div>`
    };
    $("#app").innerHTML = ORDER.filter(id => S[id].show).map(id => sec(id, S[id].heading, body[id]())).join("");

    /* footer */
    const social = [["GitHub", K.github], ["LinkedIn", K.linkedin], ["Facebook", K.facebook], ["Instagram", K.instagram], ["WhatsApp", waUrl(K.whatsapp)], ["Resume", K.resume], ...F.links.map(l => [l.label, l.url])]
      .map(([t, u]) => [t, safeUrl(u)]).filter(([t, u]) => t && u);
    $("#footer").innerHTML = `<div class="fbox rv"><div class="fgrid">
      <div><span class="fbrand">${esc(F.name)}</span><p class="ftag">${esc(F.tagline)}</p>${F.sign ? `<p class="fsign">${esc(F.sign)}</p>` : ""}</div>
      <div><h4>Explore</h4><ul>${navLinks.map(id => `<li><a href="#${id}">${esc(S[id].nav)}</a></li>`).join("")}</ul></div>
      <div><h4>Connect</h4><ul><li><a href="mailto:${esc(K.email)}">${esc(K.email)}</a></li>${social.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a></li>`).join("")}</ul></div>
      </div><div class="fbar"><span>${esc(F.copyright.replace("{year}", new Date().getFullYear()))}</span><a class="pill btn" href="#top">Back to top ↑</a></div></div>`;

    const images = new IntersectionObserver((entries, observer) => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      observer.unobserve(img);
      Store.image(img.dataset.src)
        .then(s => { if (s && img.isConnected) img.src = safeImg(s); })
        .catch(e => console.warn("Project image load failed:", e));
    }), { rootMargin: "250px 0px" });
    mediaObserver = images;
    document.querySelectorAll("img[data-src]").forEach(img => images.observe(img));
    wire(C);
    document.querySelectorAll(".showcase").forEach(wireShowcase);
    fab(K);
    scrubLead();
    typeTerminal();
    if (needsHeroRender) scheduleHero(H);
  }
  const safeImg = s => s.startsWith("data:image/") ? s : safeUrl(s);

  function wire(C) {
    const form = $("#cf");
    if (form) form.onsubmit = async e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const note = $("#fnote"), button = form.querySelector("button");
      const mailto = () => { location.href = `mailto:${C.contact.email}?subject=${encodeURIComponent("Hello from " + data.name)}&body=${encodeURIComponent(data.message + "\n\n" + data.email)}`; };
      if (!Store.live) { await Store.sendMessage(data).catch(() => {}); return mailto(); }
      button.disabled = true; note.textContent = "Sending…";
      try { await Store.sendMessage(data); form.reset(); note.textContent = "Message sent. Thank you!"; }
      catch (err) { note.textContent = "Could not send. Opening your email app…"; mailto(); }
      button.disabled = false;
    };

    $("#copy").onclick = async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(C.contact.email); b.textContent = "Copied"; }
      catch (err) { b.textContent = "Copy failed"; }
      setTimeout(() => (b.innerHTML = 'Copy<span class="long"> email</span>'), 1600);
    };

    /* scroll storytelling */
    const observer = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); observer.unobserve(x.target); } }), { threshold: .15, rootMargin: "0px 0px -8% 0px" });
    revealObserver = observer;
    document.querySelectorAll(".rv,.sp,.ti").forEach(n => observer.observe(n));
    const dock = $("#dock"), clone = $("#nav").cloneNode(true);
    clone.removeAttribute("id"); dock.replaceChildren(clone);
    const links = dock.querySelectorAll("a"), moving = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    let tick = 0;
    const upd = () => {
      tick = 0;
      const vh = innerHeight;
      dock.classList.toggle("show", $("#top").getBoundingClientRect().bottom < vh * .4);
      let cur = "";
      ORDER.forEach(id => { const s = document.getElementById(id); if (s && s.getBoundingClientRect().top < vh * .4) cur = id; });
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + cur;
        if (on && !a.classList.contains("on") && clone.scrollWidth > clone.clientWidth) clone.scrollLeft = a.offsetLeft - (clone.clientWidth - a.offsetWidth) / 2;
        a.classList.toggle("on", on);
      });
      const tl = $("#tl");
      if (tl) { const t = tl.getBoundingClientRect(); tl.style.setProperty("--p", Math.max(0, Math.min(1, (vh * .6 - t.top) / t.height))); }
      if (moving) document.querySelectorAll(".art").forEach(a => { const r = a.getBoundingClientRect(); a.style.transform = `translateY(${((r.top + r.height / 2 - vh / 2) * -.06).toFixed(1)}px)`; });
    };
    addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true, signal: renderController.signal });
    addEventListener("resize", upd, { signal: renderController.signal });
    upd();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  (async () => {
    let lastRendered = "";
    const update = data => {
      const signature = JSON.stringify(data);
      if (signature === lastRendered) return;
      lastRendered = signature;
      render(data);
    };
    const cached = Store.cached();
    update(cached || Store.publicCopy(Store.full()));
    Store.subscribePublic(update, e => console.warn("Live content update failed:", e))
      .catch(e => console.warn("Content subscription failed:", e));
  })();
})();
