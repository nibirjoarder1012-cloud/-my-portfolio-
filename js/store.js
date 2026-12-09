/* Data layer: Firebase configured thakle Firestore, na thakle localStorage (demo mode). */
(() => {
  const cfg = window.FIREBASE_CONFIG || {};
  const live = !!(cfg.apiKey && cfg.projectId);
  const KEY = "pf_content", CACHE = "pf_cache", MSG = "pf_messages", MEDIA = "pf_media:";
  const clone = o => JSON.parse(JSON.stringify(o));
  const isObj = o => o && typeof o === "object" && !Array.isArray(o);

  /* saved data te kono field na thakle default theke ney; type na mille default */
  function merge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over : clone(base);
    if (isObj(base)) {
      const out = {};
      for (const k in base) out[k] = merge(base[k], isObj(over) ? over[k] : undefined);
      return out;
    }
    return typeof over === typeof base ? over : base;
  }
  const full = data => merge(window.DEFAULT_CONTENT, data || {});
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* draft item gulo public copy te jay na */
  function publicCopy(c) {
    const p = clone(c);
    for (const k of ["web", "apps", "lab"]) p[k] = p[k].filter(x => x.published !== false);
    return p;
  }

  let fbPromise;
  function fb() {
    if (!fbPromise) {
      const base = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
      fbPromise = Promise.all(["app", "firestore"].map(n => import(base + n + ".js")))
        .then(([A, F]) => {
          const app = A.initializeApp(cfg);
          return { F, app, db: F.getFirestore(app) };
        })
        .catch(e => { fbPromise = null; throw e; });
    }
    return fbPromise;
  }

  /* auth sudhu admin e lage, tai public site e load hoy na (fast) */
  let authPromise;
  async function fbAuth() {
    const { app } = await fb();
    if (!authPromise) authPromise = import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js").then(U => ({ U, auth: U.getAuth(app) })).catch(e => { authPromise = null; throw e; });
    return authPromise;
  }

  /* public read: Firestore REST (SDK load chara, fast, timeout shoho) */
  const dec = v => {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]));
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
    if ("timestampValue" in v) return v.timestampValue;
    return null;
  };
  async function restDoc(path, ms = 9000) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/${path}?key=${cfg.apiKey}`, { signal: ctl.signal });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("REST " + r.status);
      return dec({ mapValue: { fields: (await r.json()).fields || {} } });
    } finally { clearTimeout(t); }
  }
  const imgMem = {};

  window.Store = {
    live,
    full,
    publicCopy,

    /* website er jonno */
    async loadPublic() {
      if (!live) return publicCopy(full(read(KEY)));
      let raw;
      try { raw = await restDoc("site/public"); }
      catch (e) { const { F, db } = await fb(); const snap = await F.getDoc(F.doc(db, "site", "public")); raw = snap.exists() ? snap.data() : null; }
      const data = publicCopy(full(raw));
      try { write(CACHE, data); } catch (e) {}
      return data;
    },
    cached() { const c = live ? read(CACHE) : null; return c && full(c); },

    /* admin er jonno */
    async loadDraft() {
      if (!live) return full(read(KEY));
      const { F, db } = await fb();
      const snap = await F.getDoc(F.doc(db, "site", "draft"));
      return full(snap.exists() ? snap.data() : null);
    },
    async save(content) {
      if (!live) return write(KEY, content);
      const { F, db } = await fb();
      const batch = F.writeBatch(db);
      batch.set(F.doc(db, "site", "draft"), content);
      batch.set(F.doc(db, "site", "public"), publicCopy(content));
      await batch.commit();
    },

    /* images: "media:<id>" reference, data alada document e */
    async addImage(dataUrl) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      if (!live) localStorage.setItem(MEDIA + id, dataUrl);
      else {
        const { F, db } = await fb();
        await F.setDoc(F.doc(db, "media", id), { data: dataUrl });
      }
      return "media:" + id;
    },
    async image(ref) {
      if (!ref || !ref.startsWith("media:")) return ref || "";
      const id = ref.slice(6);
      if (!live) return localStorage.getItem(MEDIA + id) || "";
      if (imgMem[id]) return imgMem[id];
      try { const c = localStorage.getItem("pf_img:" + id); if (c) return (imgMem[id] = c); } catch (e) {}
      let d = "";
      try { d = (await restDoc("media/" + id, 20000))?.data || ""; }
      catch (e) { const { F, db } = await fb(); const snap = await F.getDoc(F.doc(db, "media", id)); d = snap.exists() ? snap.data().data : ""; }
      if (d) { imgMem[id] = d; try { localStorage.setItem("pf_img:" + id, d); } catch (e) {} }
      return d;
    },

    /* contact messages */
    async sendMessage(m) {
      const msg = { name: m.name, email: m.email, message: m.message };
      if (!live) return write(MSG, [{ id: String(Date.now()), ...msg, at: Date.now() }, ...read(MSG, [])]);
      const { F, db } = await fb();
      await F.addDoc(F.collection(db, "messages"), { ...msg, at: F.serverTimestamp() });
    },
    async messages() {
      if (!live) return read(MSG, []);
      const { F, db } = await fb();
      const snap = await F.getDocs(F.query(F.collection(db, "messages"), F.orderBy("at", "desc"), F.limit(200)));
      return snap.docs.map(d => ({ id: d.id, ...d.data(), at: d.data().at?.toMillis?.() || 0 }));
    },
    async deleteMessage(id) {
      if (!live) return write(MSG, read(MSG, []).filter(m => m.id !== id));
      const { F, db } = await fb();
      await F.deleteDoc(F.doc(db, "messages", id));
    },

    /* auth (live mode only) */
    async onAuth(cb) { const { U, auth } = await fbAuth(); U.onAuthStateChanged(auth, cb); },
    async login(email, pass) { const { U, auth } = await fbAuth(); await U.signInWithEmailAndPassword(auth, email, pass); },
    async logout() { const { U, auth } = await fbAuth(); await U.signOut(auth); },
    async isAdmin(uid) {
      const { F, db } = await fb();
      try { return (await F.getDoc(F.doc(db, "admins", uid))).exists(); } catch (e) { return false; }
    }
  };
})();