/* Hero: dotted portrait + beanie + chosma, scroll korle khule jay */
(() => {
  const $ = s => document.querySelector(s);
  const W = 600, H = 800;
  const MAX_STIPPLE_SIZE = 560;
  const rand = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => v * v * (3 - 2 * v);

  /* grayscale canvas -> kalo dot (Floyd-Steinberg) */
  function stipple(src, out, white = 255) {
    const scale = Math.min(1, MAX_STIPPLE_SIZE / Math.max(src.width, src.height));
    const w = Math.round(src.width * scale), h = Math.round(src.height * scale);
    let input = src;
    if (scale < 1) {
      input = document.createElement("canvas");
      input.width = w; input.height = h;
      input.getContext("2d").drawImage(src, 0, 0, w, h);
    }
    const d = input.getContext("2d").getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h), hist = new Uint32Array(256), r = rand(11);
    let n = 0;
    for (let i = 0; i < w * h; i++) {
      const a = d[i * 4 + 3] / 255;
      const l = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) * a + 255 * (1 - a);
      g[i] = l;
      if (a > .5) { hist[l | 0]++; n++; }
    }
    const level = q => { let s = 0; for (let v = 0; v < 256; v++) if ((s += hist[v]) >= n * q) return v; return 255; };
    const lo = level(.03), hi = Math.max(lo + 40, level(.96));
    out.width = w; out.height = h;
    const ctx = out.getContext("2d"), img = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const y = (i / w) | 0;
      let v = d[i * 4 + 3] < 20 ? 255 : (g[i] - lo) * white / (hi - lo);
      v = Math.max(0, Math.min(255, v));
      const fade = clamp((y - h * .8) / (h * .17));
      g[i] = v + (255 - v) * fade;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, black = g[i] < 128 + (r() - .5) * 70, err = g[i] - (black ? 0 : 255);
      if (x + 1 < w) g[i + 1] += err * 7 / 16;
      if (y + 1 < h) { if (x) g[i + w - 1] += err * 3 / 16; g[i + w] += err * 5 / 16; if (x + 1 < w) g[i + w + 1] += err / 16; }
      if (black) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 17; img.data[i * 4 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  const canvas = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };

  /* photo na thakle ei ankha face */
  function placeholder() {
    const c = canvas(), x = c.getContext("2d"), r = rand(5);
    const grey = v => `rgb(${v},${v},${v})`;
    const oval = (cx, cy, rx, ry, fill, blur = 0, rot = 0) => { x.filter = `blur(${blur}px)`; x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); x.filter = "none"; };
    const path = (p, fill, blur = 0) => { x.filter = `blur(${blur}px)`; x.fillStyle = fill; x.fill(new Path2D(p)); x.filter = "none"; };
    path("M70 800C80 700 170 680 232 655L240 560H360L368 655C430 680 520 700 530 800Z", grey(170));
    path("M238 560H362L356 650C325 678 275 678 244 650Z", grey(135), 8);
    oval(164, 425, 24, 46, grey(165), 2); oval(436, 425, 24, 46, grey(110), 2);
    const face = "M170 350C170 200 430 200 430 350C432 455 408 545 352 600C322 628 278 628 248 600C192 545 168 455 170 350Z";
    path(face, grey(222), 1);
    x.save(); x.clip(new Path2D(face));
    oval(445, 440, 85, 220, "rgba(20,20,20,.55)", 28); oval(165, 480, 36, 150, "rgba(20,20,20,.3)", 22);
    oval(300, 610, 90, 45, "rgba(30,30,30,.4)", 18);
    for (const [ex, dark] of [[243, .35], [357, .55]]) {
      oval(ex, 390, 46, 24, `rgba(30,30,30,${dark})`, 12);
      oval(ex, 394, 24, 10, grey(235), 1); oval(ex, 394, 9, 9, grey(25), 1);
      x.strokeStyle = grey(35); x.lineWidth = 4; x.beginPath(); x.moveTo(ex - 27, 392); x.quadraticCurveTo(ex, 376, ex + 27, 392); x.stroke();
      oval(ex, 355, 40, 8, grey(40), 3, ex < 300 ? -.07 : .07);
    }
    path("M302 380C310 430 322 462 330 482C320 498 300 492 290 494C306 480 306 440 302 380Z", "rgba(25,25,25,.5)", 5);
    oval(300, 495, 30, 8, "rgba(25,25,25,.45)", 5);
    path("M255 537Q300 524 345 535Q300 547 255 537Z", grey(45), 1);
    path("M263 541Q300 575 337 540Q300 553 263 541Z", grey(120), 3);
    x.restore();
    const hair = "M163 400C140 290 160 195 235 165C290 135 400 150 432 215C462 270 455 340 437 400C428 330 420 300 398 270C340 295 250 285 205 262C182 300 174 340 163 400Z";
    path(hair, grey(38), 1);
    x.save(); x.clip(new Path2D(hair)); x.lineWidth = 2;
    for (let i = 0; i < 700; i++) {
      const px = 150 + r() * 300, py = 145 + r() * 260;
      x.strokeStyle = `rgba(255,255,255,${r() * .18})`; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14, py - 12, px + 30, py - 6); x.stroke();
    }
    x.restore();
    return c;
  }

  /* wool beanie, canvas e ansh ansh kore ankha */
  function beanie(c, tag) {
    const x = c.getContext("2d"), r = rand(23);
    c.width = 720; c.height = 460; x.scale(2, 2);
    const dome = new Path2D("M42 150C40 66 100 18 180 18S320 66 318 150Q180 118 42 150Z");
    const cuff = new Path2D("M30 140Q180 102 330 140L336 200Q180 166 24 200Z");
    const piece = (p, base, top) => {
      const g = x.createLinearGradient(0, top, 360, top + 160);
      g.addColorStop(0, "#3d3d3f"); g.addColorStop(.45, base); g.addColorStop(1, "#121213");
      x.fillStyle = g; x.fill(p);
    };
    const fuzz = (p, top, height) => {
      x.save(); x.clip(p);
      for (let i = 0; i < 3200; i++) {
        const px = 20 + r() * 320, py = top + r() * height, v = 20 + r() * 80 | 0;
        x.strokeStyle = `rgba(${v},${v},${v},.55)`; x.lineWidth = .7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + r() * 6 - 3, py + r() * 6 - 3); x.stroke();
      }
      x.restore();
    };
    const halo = p => { x.save(); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = 34; x.shadowOffsetY = 14; x.fillStyle = "#222"; x.fill(p); x.restore(); };
    halo(dome); piece(dome, "#262627", 18);
    x.save(); x.clip(dome); x.lineWidth = 4;
    for (let i = -8; i <= 8; i++) { x.strokeStyle = "rgba(0,0,0,.38)"; x.beginPath(); x.moveTo(180 + i * 4, 20); x.quadraticCurveTo(180 + i * 21, 60, 180 + i * 18, 160); x.stroke(); }
    x.restore(); fuzz(dome, 15, 140);
    halo(cuff); piece(cuff, "#2b2b2d", 110);
    x.save(); x.clip(cuff);
    for (let i = 34; i < 336; i += 11) {
      const sag = 26 * (1 - ((i - 180) / 150) ** 2);
      x.strokeStyle = "rgba(0,0,0,.5)"; x.lineWidth = 4; x.beginPath(); x.moveTo(i, 150 - sag); x.lineTo(i, 212 - sag); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 2; x.beginPath(); x.moveTo(i + 4, 150 - sag); x.lineTo(i + 4, 212 - sag); x.stroke();
    }
    x.restore(); fuzz(cuff, 110, 95);
    if (!tag) return;
    x.save(); x.translate(305, 164); x.rotate(.09);
    x.fillStyle = "#3155ff"; x.fillRect(-10, -26, 22, 52);
    x.rotate(-Math.PI / 2); x.fillStyle = "#fff"; x.font = '600 10px "JetBrains Mono",monospace'; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(tag.slice(0, 9), 0, 1); x.restore();
  }

  /* ---------- scroll ---------- */
  let ready = false, renderToken = 0;
  const hero = () => $("#top");
  function setLayerImage(base, src) {
    let img = base.parentElement.querySelector(".custom-image");
    if (!src) {
      if (img) img.remove();
      base.hidden = false;
      return;
    }
    if (!img) {
      img = new Image();
      img.className = "custom-image";
      img.alt = "";
      base.after(img);
    }
    base.hidden = true;
    if (img.getAttribute("src") !== src) img.src = src;
  }

  function update() {
    const h = hero(), fig = $("#figure");
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const range = h.offsetHeight - innerHeight;
    const p = still || range <= 0 ? 0 : clamp(-h.getBoundingClientRect().top / range);
    const away = ease(clamp(p / .22));
    $("#intro").style.opacity = 1 - away;
    $("#intro").style.transform = `translateY(${-60 * away}px)`;
    document.querySelectorAll(".fx").forEach(n => { n.style.opacity = 1 - away; n.style.visibility = away === 1 ? "hidden" : ""; });
    $("#labels").style.transform = `translateY(${-p * 160}px)`;

    /* figure ke screen er niche-majhe niye asha, jate upore jinish uthte pare */
    const move = ease(clamp(p / .35));
    const box = fig.offsetHeight;
    const targetTop = innerHeight * .56 - box * .52;
    fig.style.transform = `translate(-50%,${(targetTop - fig.offsetTop) * move}px)`;

    const hat = ease(clamp((p - .16) / .38)), specs = ease(clamp((p - .46) / .38));
    const k = box / H;
    const top = Math.max(0, targetTop);
    $("#beanieL").style.transform = `translateY(${-Math.min(320 * k, top + 80 * k) * hat}px) rotate(${-7 * hat}deg)`;
    $("#glassesL").style.transform = `translateY(${-305 * k * specs}px) rotate(${-3 * specs}deg)`;
  }

  window.Hero = {
    async render(hero) {
      const token = ++renderToken;
      const out = $("#face");
      beanie($("#beanie"), hero.tag);
      stipple(placeholder(), out);
      $("#ph-tag").hidden = false;

      /* position admin theke thik kora jay */
      const place = (el, y, size, base) => { el.style.top = (base.top + y / 8) + "%"; el.style.width = base.w * size / 100 + "%"; };
      place($("#beanieL"), hero.beanieY, hero.beanieSize, { top: 9.5, w: 60 });
      place($("#glassesL"), hero.glassesY, hero.glassesSize, { top: 44, w: 49 });
      $("#beanieL").hidden = !hero.beanie;
      $("#glassesL").hidden = !hero.glasses;

      if (!ready) {
        ready = true;
        let tick = 0;
        addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; update(); }); }, { passive: true });
        addEventListener("resize", update);
      }
      update();

      const load = ref => Store.image(ref).catch(e => { console.warn("Hero image load failed:", e); return ""; });
      const [beanieSrc, glassesSrc, photoSrc] = await Promise.all([
        load(hero.beanieImg), load(hero.glassesImg), load(hero.photo)
      ]);
      if (token !== renderToken) return;
      setLayerImage($("#beanie"), beanieSrc);
      setLayerImage($("#glasses"), glassesSrc);
      if (!photoSrc) return;
      const img = new Image();
      if (!photoSrc.startsWith("data:")) img.crossOrigin = "anonymous";
      img.onload = () => {
        if (token !== renderToken) return;
        const c = canvas(), x = c.getContext("2d");
        const s = Math.min(W / img.width, H / img.height) * hero.photoSize / 100;
        x.drawImage(img, (W - img.width * s) / 2, H - img.height * s + hero.photoY, img.width * s, img.height * s);
        try {
          if (hero.dots) stipple(c, out, 232);
          else { out.width = W; out.height = H; out.getContext("2d").drawImage(c, 0, 0); }
          $("#ph-tag").hidden = true;
        } catch (e) { console.warn("Photo effect failed (upload the photo from admin):", e); }
      };
      img.onerror = () => console.warn("Hero photo could not be loaded.");
      img.src = photoSrc;
    }
  };
})();
