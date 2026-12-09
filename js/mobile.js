/* Phone e Skills: category tab, ek bare ekta */
(() => {
  const app = document.getElementById("app");
  const build = () => {
    const wrap = app.querySelector("#skills .wrap");
    if (!wrap || wrap.querySelector(".tabsk")) return;
    const cats = [...wrap.querySelectorAll(".cat")];
    const bar = document.createElement("div"); bar.className = "tabsk";
    const pick = i => {
      cats.forEach((c, n) => c.classList.toggle("sel", n === i));
      [...bar.children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    };
    cats.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c.querySelector("h3").textContent;
      b.onclick = () => { pick(i); requestAnimationFrame(() => c.classList.add("in")); };
      bar.append(b);
    });
    cats[0]?.before(bar);
    pick(0);
  };
  /* Phone e Lab: tap korle details khole */
  const lab = () => {
    if (!matchMedia("(max-width:820px)").matches) return;
    app.querySelectorAll("#lab .row:not([role])").forEach((row, i) => {
      row.setAttribute("role", "button");
      row.tabIndex = 0;
      const set = open => { row.classList.toggle("open", open); row.setAttribute("aria-expanded", open); };
      set(i === 0);
      row.onclick = () => set(!row.classList.contains("open"));
      row.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); row.click(); } };
    });
  };
  const all = () => { build(); lab(); };
  new MutationObserver(all).observe(app, { childList: true });
  all();
})();
