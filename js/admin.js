/* Admin dashboard: schema theke form banay */
(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : (k in n ? (n[k] = v) : n.setAttribute(k, v));
    n.append(...kids.filter(k => k != null && k !== false));
    return n;
  };

  /* field: [key, label, type, extra] */
  const project = [["name", "Name"], ["category", "Category tag"], ["tags", "Tech tags (comma diye, jemon: PHP, MySQL)"], ["desc", "Description", "area"], ["url", "Website link"], ["github", "GitHub link"], ["caseStudy", "Case study link"], ["image", "Cover image", "image"], ["featured", "Blue cover (featured)", "check"], ["published", "Published (off = draft)", "check"]];
  const appProject = project.map(p => p[0] === "url" ? ["url", "App link (Play Store / APK / website)"] : p[0] === "name" ? ["name", "App name"] : p);
  const sectionFields = [["nav", "Menu name"], ["heading", "Section heading"], ["show", "Show this section", "check"]];
  const section = id => ({ path: ["sections", id], fields: sectionFields });
  const TABS = {
    "Overview": "overview",
    "General": [{ path: ["site"], fields: [["logo", "Logo text"], ["title", "Browser tab title"], ["description", "SEO description", "area"]] },
      { title: "Contact & social links", path: ["contact"], fields: [["email", "Email"], ["github", "GitHub link"], ["linkedin", "LinkedIn link"], ["facebook", "Facebook link"], ["instagram", "Instagram link"], ["whatsapp", "WhatsApp number (country code soho, jemon 8801XXXXXXXXX)"], ["resume", "Resume link (Drive link ba resume.pdf)"]] }],
    "Hero": [{ path: ["hero"], fields: [["line1", "Headline line 1"], ["line2", "Headline line 2 (grey)"], ["sub", "Intro text", "area"], ["signature", "Handwritten name"], ["signNote", "Handwritten note (name er niche, optional)"], ["hi", "Hi bubble"], ["hiAlts", "Bubble click korle onno message (protita line e ekta; badge dite: text | badge)", "lines"], ["photo", "Your photo (background chara PNG best)", "image"], ["dots", "Dotted effect on photo", "check"], ["photoSize", "Photo size", "range", [50, 180]], ["photoY", "Photo upore / niche", "range", [-300, 300]], ["beanie", "Show beanie", "check"], ["tag", "Beanie tag text"], ["beanieSize", "Beanie size", "range", [60, 160]], ["beanieY", "Beanie upore / niche", "range", [-150, 150]], ["beanieImg", "Nijer beanie PNG (optional)", "image"], ["glasses", "Show chosma", "check"], ["glassesSize", "Chosma size", "range", [60, 160]], ["glassesY", "Chosma upore / niche", "range", [-150, 150]], ["glassesImg", "Nijer chosma PNG (optional)", "image"], ["labels", "Floating words (protita line e ekta)", "lines"]] }, { title: "Now building strip", path: ["now"], fields: [["show", "Show strip", "check"], ["label", "Small label"], ["title", "Name"], ["text", "Text"], ["url", "Link"]] }],
    "About": [section("process"), { path: ["about"], fields: [["lead", "Main paragraph", "area"], ["facts", "Fact cards", "list", [["title", "Title"], ["text", "Text", "area"]]]] }],
    "Skills": [section("skills"), { path: [], fields: [["skills", "Skill categories", "list", [["name", "Category name"], ["items", "Skills", "list", [["name", "Skill name"], ["icon", "Short icon text"], ["learning", "Show 'learning' tag", "check"]]]]]] }],
    "Website Projects": [{ path: [], fields: [["web", "Websites", "list", project, true]] }, { title: "Section settings", path: ["sections", "work"], fields: sectionFields }],
    "App Development": [{ path: [], fields: [["apps", "Apps", "list", appProject, true]] }, { title: "Section text", path: [], fields: [["appsHeading", "Section heading"], ["appsEmpty", "Text when there are no apps"]] }],
    "Cyber Security": [section("lab"), { path: [], fields: [["lab", "Lab entries", "list", [["title", "Title"], ["category", "Category"], ["desc", "Description", "area"], ["status", "Status badge"], ["published", "Published (off = draft)", "check"]]], ["terminal", "Terminal lines (command er age $ din)", "lines"]] }],
    "Growth": [section("growth"), { path: [], fields: [["timeline", "Timeline", "list", [["title", "Title"], ["desc", "Description", "area"], ["status", "Status badge"]]]] }],
    "Contact": [section("contact")],
    "Footer": [{ path: ["footer"], fields: [["name", "Big name"], ["tagline", "Tagline", "area"], ["sign", "Handwritten line"], ["copyright", "Copyright ({year} = current year)"], ["links", "Extra links", "list", [["label", "Label"], ["url", "Link"]]]] }],
    "Messages": "messages",
    "Backup": "backup"
  };

  let data, tab = "Overview", dirty = false, started = false;
  const status = (t, bad) => { $("#status").textContent = t; $("#status").className = bad ? "err" : ""; };
  const changed = () => { dirty = true; status("Unsaved changes"); };
  addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  const blank = fields => Object.fromEntries(fields.map(([k, , t]) => [k, t === "check" ? k === "published" : t === "list" ? [] : ""]));

  function field(obj, [key, label, type, sub, rich]) {
    if (type === "check") return el("label", { className: "check" }, el("input", { type: "checkbox", checked: !!obj[key], onchange: e => { obj[key] = e.target.checked; changed(); } }), label);
    if (type === "range") {
      const out = el("small", {}, " " + obj[key]);
      return el("label", {}, label, out, el("input", { type: "range", min: sub[0], max: sub[1], value: obj[key], style: "display:block;width:100%", oninput: e => { obj[key] = Number(e.target.value); out.textContent = " " + obj[key]; changed(); } }));
    }
    if (type === "list") return list(obj, key, label, sub, rich);
    if (type === "image") return image(obj, key, label);
    if (type === "lines") return el("label", {}, label, el("textarea", { rows: 8, value: (obj[key] || []).join("\n"), oninput: e => { obj[key] = e.target.value.split("\n").map(s => s.trim()).filter(Boolean); changed(); } }));
    const input = el(type === "area" ? "textarea" : "input", { value: obj[key] ?? "", oninput: e => { obj[key] = e.target.value; changed(); } });
    if (type === "area") input.rows = 3;
    return el("label", {}, label, input);
  }

  const open = new WeakSet();
  function list(obj, key, label, fields, rich) {
    const wrap = el("div", { className: "sub" });
    const draw = () => {
      const arr = obj[key] || (obj[key] = []);
      const move = (i, d) => { [arr[i], arr[i + d]] = [arr[i + d], arr[i]]; changed(); draw(); };
      wrap.replaceChildren(el("h3", {}, label), ...(rich && !arr.length ? [el("p", { className: "none" }, "Ekhono kono project nai. Niche button chepe prothom ta add korun.")] : []), ...arr.map((item, i) => {
        const title = () => item.name || item.title || item.label || "New item";
        const heading = el("b", {}, title());
        const body = el("div", { hidden: !open.has(item) }, ...fields.map(f => field(item, f)));
        const thumb = el("img", { alt: "", hidden: true });
        const badges = el("span", { className: "badges" });
        const sub = el("small", {});
        const info = () => {
          heading.textContent = title();
          sub.textContent = [item.category, item.url && item.url.replace(/^https?:\/\//, "")].filter(Boolean).join(" · ") || "Kono category nai";
          badges.replaceChildren(el("span", { className: "bd " + (item.published === false ? "draft" : "live") }, item.published === false ? "Draft" : "Published"), ...(item.featured ? [el("span", { className: "bd" }, "Featured")] : []));
          if (rich) Store.image(item.image).then(s => { thumb.hidden = !s; if (s) thumb.src = s; }).catch(() => {});
        };
        info();
        body.addEventListener("input", info);
        body.addEventListener("change", info);
        return el("div", { className: "item" },
          el("div", { className: "head" }, ...(rich ? [thumb, el("div", { className: "pinfo" }, heading, sub, badges)] : [heading]),
            el("button", { type: "button", className: "btn sm", onclick: () => { body.hidden = !body.hidden; body.hidden ? open.delete(item) : open.add(item); } }, "Edit"),
            el("button", { type: "button", className: "btn sm", disabled: i === 0, "aria-label": "Move up", onclick: () => move(i, -1) }, "↑"),
            el("button", { type: "button", className: "btn sm", disabled: i === arr.length - 1, "aria-label": "Move down", onclick: () => move(i, 1) }, "↓"),
            el("button", { type: "button", className: "btn sm red", onclick: () => { if (confirm(`Delete "${title()}"?`)) { arr.splice(i, 1); changed(); draw(); } } }, "Delete")),
          body);
      }), el("button", { type: "button", className: "btn sm blue", onclick: () => { const item = blank(fields); open.add(item); arr.push(item); changed(); draw(); } }, rich ? "+ Add new project" : "+ Add"));
    };
    draw();
    return wrap;
  }

  /* upload er age chhoto kora, jate Firestore er 1MB limit e thake */
  async function compress(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("Image porte parlam na")); i.src = url; });
      for (let max = 1400; max >= 400; max -= 200) {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = el("canvas", { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL("image/webp", .82); /* webp transparency rakhe */
        if (out.length < 600000) return out;
      }
      throw new Error("Image ta onek boro");
    } finally { URL.revokeObjectURL(url); }
  }

  function image(obj, key, label) {
    const preview = el("img", { alt: "", hidden: true });
    const show = () => { preview.hidden = true; Store.image(obj[key]).then(s => { if (s) { preview.src = s; preview.hidden = false; } }).catch(() => {}); };
    const url = el("input", { value: obj[key] || "", placeholder: "Image URL, ba niche theke upload", oninput: e => { obj[key] = e.target.value.trim(); changed(); show(); } });
    const file = el("input", { type: "file", accept: "image/*", onchange: async () => {
      if (!file.files[0]) return;
      try {
        status("Uploading image…");
        obj[key] = await Store.addImage(await compress(file.files[0]));
        url.value = obj[key]; changed(); show(); url.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (e) { status("Upload failed: " + e.message, true); }
      file.value = "";
    } });
    show();
    return el("div", { className: "img" }, el("label", {}, label, url), preview, file, " ",
      el("button", { type: "button", className: "btn sm red", onclick: () => { obj[key] = ""; url.value = ""; changed(); show(); url.dispatchEvent(new Event("input", { bubbles: true })); } }, "Remove"));
  }

  async function messagesView(panel) {
    const box = el("div", {}, "Loading…");
    panel.append(box);
    try {
      const msgs = await Store.messages();
      box.replaceChildren(...(msgs.length ? msgs.map(m => el("div", { className: "box msg" },
        el("div", { className: "head" }, el("b", {}, m.name),
          el("a", { className: "btn sm", href: "mailto:" + encodeURIComponent(m.email).replace("%40", "@") }, "Reply"),
          el("button", { type: "button", className: "btn sm red", onclick: async () => { if (!confirm("Delete this message?")) return; try { await Store.deleteMessage(m.id); render(); } catch (e) { status("Delete failed: " + e.message, true); } } }, "Delete")),
        el("small", {}, m.email + (m.at ? " · " + new Date(m.at).toLocaleString() : "")),
        el("p", {}, m.message))) : [el("p", {}, "Ekhono kono message nai.")]));
    } catch (e) { box.textContent = "Messages load hoy nai: " + e.message; }
  }

  /* backup/export e uploaded image gulo vitorei diye dey */
  async function inlineImages(c) {
    const copy = JSON.parse(JSON.stringify(c));
    const targets = [copy.hero, ...copy.web, ...copy.apps];
    for (const t of targets) for (const k of ["photo", "image", "beanieImg", "glassesImg"]) if (t[k]?.startsWith("media:")) t[k] = await Store.image(t[k]);
    return copy;
  }
  function download(name, text) {
    const a = el("a", { href: URL.createObjectURL(new Blob([text])), download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  /* import kora data te boro image thakle abar media te rakhe */
  async function storeImages(c) {
    for (const t of [c.hero, ...c.web, ...c.apps]) for (const k of ["photo", "image", "beanieImg", "glassesImg"]) if (t[k]?.startsWith("data:image/")) t[k] = await Store.addImage(t[k]);
    return c;
  }

  function backupView(panel) {
    const file = el("input", { type: "file", accept: ".json", onchange: async () => {
      try {
        const parsed = JSON.parse(await file.files[0].text());
        if (!parsed.hero || !parsed.sections) throw new Error("Eta portfolio backup file na");
        data = await storeImages(Store.full(parsed));
        changed(); status("Imported. Check kore Save din.");
      } catch (e) { status("Import failed: " + e.message, true); }
      file.value = "";
    } });
    panel.append(
      el("div", { className: "box" }, el("p", {}, "Sob content er ekta backup file namiye rakhun."),
        el("button", { type: "button", className: "btn", onclick: async () => download("portfolio-backup.json", JSON.stringify(await inlineImages(data), null, 2)) }, "Download backup")),
      el("div", { className: "box" }, el("p", {}, "Backup theke restore:"), file),
      el("div", { className: "box" }, el("p", {}, "Firebase chara publish korte: ei content.js download kore js/content.js replace korun, tarpor abar host e upload din. (Draft item gulo ete thake na.)"),
        el("button", { type: "button", className: "btn", onclick: async () => download("content.js", "window.DEFAULT_CONTENT = " + JSON.stringify(await inlineImages(Store.publicCopy(data)), null, 2) + ";\n") }, "Download content.js")),
      el("div", { className: "box" }, el("p", {}, "Original default content e firiye nin (Save na deya porjonto live hobe na)."),
        el("button", { type: "button", className: "btn red", onclick: () => { if (confirm("Sob content default e reset korben?")) { data = Store.full(); changed(); } } }, "Reset to default")));
  }

  function overviewView(panel) {
    const live = a => a.filter(x => x.published !== false).length;
    const go = t => () => { tab = t; render(); scrollTo(0, 0); };
    const stat = (n, text, to, cta) => el("button", { type: "button", className: "stat", onclick: go(to) }, el("b", {}, String(n)), el("span", {}, text), el("em", {}, cta));
    const msgs = el("b", {}, "…");
    const msgBtn = el("button", { type: "button", className: "stat", onclick: go("Messages") }, msgs, el("span", {}, "Messages"), el("em", {}, "Dekhun"));
    Store.messages().then(m => (msgs.textContent = String(m.length))).catch(() => (msgs.textContent = "–"));
    const state = a => `${live(a)} published, ${a.length - live(a)} draft`;
    panel.append(
      el("div", { className: "box" }, el("p", { className: "lead" }, "Ekhan theke website er shob kichu edit, add ba delete kora jay. Change korar por upore ", el("b", {}, "Save & publish"), " din."),
        el("button", { type: "button", className: "btn blue", onclick: () => { tab = "Website Projects"; render(); const b = [...document.querySelectorAll("#panel .sub")][0]?.querySelector(".btn.blue"); b?.click(); } }, "+ Add new project")),
      el("div", { className: "stats" },
        stat(data.web.length, `Website projects (${state(data.web)})`, "Website Projects", "Edit / delete"),
        stat(data.apps.length, `Apps (${state(data.apps)})`, "App Development", "Edit / add"),
        stat(data.lab.length, `Cyber security entries (${state(data.lab)})`, "Cyber Security", "Edit"),
        stat(data.skills.reduce((n, c) => n + (c.items || []).length, 0), "Skills", "Skills", "Edit"),
        stat(data.timeline.length, "Timeline steps", "Growth", "Edit"),
        msgBtn));
  }

  function render() {
    $("#tabs").replaceChildren(...Object.keys(TABS).map(t => el("button", { type: "button", className: t === tab ? "on" : "", onclick: () => { tab = t; render(); scrollTo(0, 0); } }, t)));
    const panel = $("#panel"), def = TABS[tab];
    panel.replaceChildren(el("h2", {}, tab));
    if (def === "overview") return overviewView(panel);
    if (def === "messages") return messagesView(panel);
    if (def === "backup") return backupView(panel);
    for (const g of def) {
      const obj = g.path.reduce((o, k) => o[k], data);
      panel.append(el("div", { className: "box" }, g.title ? el("h3", {}, g.title) : null, ...g.fields.map(f => field(obj, f))));
    }
  }

  async function save() {
    const b = $("#save");
    b.disabled = true; status("Saving…");
    try {
      const snapshot = JSON.stringify(data);
      await Store.save(JSON.parse(snapshot));
      dirty = snapshot !== JSON.stringify(data);
      status(dirty ? "Unsaved changes" : "Saved ✓");
    } catch (e) { status("Save failed: " + (e.name === "QuotaExceededError" ? "browser storage full, chhoto image din" : e.message), true); }
    b.disabled = false;
  }
  $("#save").onclick = save;
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (started) save(); } });

  async function start() {
    data = await Store.loadDraft();
    started = true;
    $("#login").hidden = true; $("#boot").hidden = true; $("#dash").hidden = false;
    render();
  }
  const fail = e => { $("#boot").hidden = false; $("#boot").textContent = "Load hoy nai: " + e.message; };

  if (!Store.live) {
    $("#demo").hidden = false;
    start().catch(fail);
    return;
  }

  $("#logout").hidden = false;
  $("#logout").onclick = async () => { if (!dirty || confirm("Unsaved change ache. Logout korben?")) { dirty = false; await Store.logout(); location.reload(); } };
  $("#loginForm").onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    $("#loginMsg").textContent = "";
    try { await Store.login(f.get("email"), f.get("password")); }
    catch (err) { $("#loginMsg").textContent = "Login failed. Email/password check korun."; }
  };
  Store.onAuth(async user => {
    if (user && await Store.isAdmin(user.uid)) { if (!started) start().catch(fail); return; }
    $("#boot").hidden = true; $("#dash").hidden = true; $("#login").hidden = false;
    if (user) { $("#loginMsg").textContent = "Ei account admin na. admins collection e ei UID add korun: " + user.uid; await Store.logout(); }
  }).catch(fail);
})();
