// The review switcher: placed in each prototype's top bar, beside the notification and profile buttons.
(function () {
  const LIST = [["p1", "Putarra"], ["p2", "Gemaru"], ["p3", "Lagusa"], ["p4", "Ritmora"], ["p5", "Sinyara"]];
  const m = location.pathname.match(/\/(p[1-5])\//);
  const cur = Math.max(0, LIST.findIndex(([p]) => m && p === m[1]));
  const go = (d) => { location.href = "../" + LIST[(cur + d + LIST.length) % LIST.length][0] + "/index.html"; };
  const chev = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelectorAll("[data-proto-switch]").forEach((el) => {
    el.classList.add("pswitch");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Ganti prototipe");
    el.innerHTML = `<button type="button" data-d="-1" aria-label="Prototipe sebelumnya: ${LIST[(cur + 4) % 5][1]}">${chev("m14.6 5 1.4 1.4L10.4 12l5.6 5.6-1.4 1.4-7-7z")}</button>`
      + `<span class="pswitch__label"><b>${cur + 1}/5</b><span>${LIST[cur][1]}</span></span>`
      + `<button type="button" data-d="1" aria-label="Prototipe berikutnya: ${LIST[(cur + 1) % 5][1]}">${chev("m9.4 5-1.4 1.4 5.6 5.6-5.6 5.6L9.4 19l7-7z")}</button>`;
    el.addEventListener("click", (e) => { const b = e.target.closest("button[data-d]"); if (b) go(+b.dataset.d); });
  });
  // [ and ] switch from the keyboard; arrow keys stay free for the page and the search field
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, [contenteditable]") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "[") go(-1);
    else if (e.key === "]") go(1);
  });
})();
