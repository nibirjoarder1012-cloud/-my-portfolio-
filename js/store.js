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
      fbPromise = Promise.all(["app", "auth", "firestore"].map(n => import(base + n + ".js")))
        .then(([A, U, F]) => {
          const app = A.initializeApp(cfg);
          return { U, F, auth: U.getAuth(app), db: F.getFirestore(app) };
        })
        .catch(e => { fbPromise = null; throw e; });
    }
    return fbPromise;
  }

  window.Store = {
    live,
    full,
    publicCopy,

    /* website er jonno */
    async loadPublic() {
      if (!live) return publicCopy(full(read(KEY)));
      const { F, db } = await fb();
      const snap = await F.getDoc(F.doc(db, "site", "public"));
      const data = publicCopy(full(snap.exists() ? snap.data() : null));
      try { write(CACHE, data); } catch (e) {}
      return data;
    },
    async subscribePublic(onData, onError) {
      if (!live) {
        onData(publicCopy(full(read(KEY))));
        const update = e => { if (e.key === KEY) onData(publicCopy(full(read(KEY)))); };
        addEventListener("storage", update);
        return () => removeEventListener("storage", update);
      }
      const { F, db } = await fb();
      return F.onSnapshot(F.doc(db, "site", "public"), snap => {
        const data = publicCopy(full(snap.exists() ? snap.data() : null));
        try { write(CACHE, data); } catch (e) {}
        onData(data);
      }, onError);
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
      const { F, db } = await fb();
      const snap = await F.getDoc(F.doc(db, "media", id));
      return snap.exists() ? snap.data().data : "";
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
    async onAuth(cb) { const { U, auth } = await fb(); U.onAuthStateChanged(auth, cb); },
    async login(email, pass) { const { U, auth } = await fb(); await U.signInWithEmailAndPassword(auth, email, pass); },
    async logout() { const { U, auth } = await fb(); await U.signOut(auth); },
    async isAdmin(uid) {
      const { F, db } = await fb();
      try { return (await F.getDoc(F.doc(db, "admins", uid))).exists(); } catch (e) { return false; }
    }
  };
})();
