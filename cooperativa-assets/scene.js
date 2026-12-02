// scene.js | Cooperativa Segura - Grupo 1
const canvas = document.getElementById("stage"),
  ctx = canvas.getContext("2d"),
  view = document.getElementById("view"),
  info = document.getElementById("info"),
  options = document.getElementById("options");
let W = 1,
  H = 1,
  dpr = 1,
  start = performance.now(),
  last = start,
  mode = "intro",
  active = -1,
  alpha = 1,
  orbit = 0.25,
  targetX = 0,
  camDistance = 12,
  desiredDistance = 12,
  desiredX = 0,
  transition = null,
  focusAt = 0,
  hotspots = [];
function resize() {
  const r = view.getBoundingClientRect();
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = r.width;
  H = r.height;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();
options.innerHTML = DATA.map(
  (d, i) =>
    `<button class="option" data-index="${i}" style="--color:${d.color}"><span>0${i + 1}</span>${d.short}</button>`,
).join("");
function setText(id, text) {
  document.getElementById(id).textContent = text;
}
function updateNav() {
  document
    .querySelectorAll(".option")
    .forEach((el, i) => el.classList.toggle("active", i === active));
  document.getElementById("prevBtn").disabled = active < 0;
  document.getElementById("nextBtn").disabled = active === DATA.length - 1;
}
function overview() {
  mode = "overview";
  active = -1;
  transition = null;
  desiredX = 0;
  desiredDistance = 12;
  info.classList.remove("show");
  document.getElementById("revealLabel").classList.add("show");
  setText("phaseChip", "02 · Cuatro pilares");
  setText("statusText", "Edificio translúcido");
  setText("hint", "Elige un pilar o pulsa → para iniciar el recorrido");
  updateNav();
}
function populate(i) {
  const d = DATA[i];
  setText("infoCount", `Torre 0${i + 1} / 04 · ${d.controls.length} controles`);
  setText("infoTitle", d.title);
  setText("infoDesc", d.desc);
  document.getElementById("controlSearch").value = "";
  renderControls();
  setText("phaseChip", `03 · ${d.short}`);
  setText("statusText", `${d.controls.length} controles · ${d.short}`);
  setText(
    "hint",
    "Pulsa un control para abrir su formato · ← → cambia de torre",
  );
  document.getElementById("revealLabel").classList.remove("show");
  info.classList.add("show");
  focusAt = performance.now();
}
function focus(i) {
  if (i < 0 || i >= DATA.length) return;
  if (mode === "intro") overview();
  if (active === i && mode === "focus") return;
  const from = active;
  info.classList.remove("show");
  active = i;
  updateNav();
  if (from >= 0 && from !== i) {
    mode = "transition";
    desiredX = 0;
    desiredDistance = 12;
    transition = { to: i, stage: "out", at: performance.now() };
    setText("phaseChip", "Transición de cámara");
    setText("hint", "La cámara se aleja y viaja al siguiente pilar");
  } else {
    mode = "focus";
    desiredX = positionX(i);
    desiredDistance = 5.8;
    setTimeout(() => {
      if (mode === "focus" && active === i) populate(i);
    }, 700);
  }
}
function positionX(i) {
  return [-2.85, -0.95, 0.95, 2.85][i];
}
document.getElementById("overviewBtn").onclick = overview;
document.getElementById("nextBtn").onclick = () =>
  focus(active < 0 ? 0 : active + 1);
document.getElementById("prevBtn").onclick = () => focus(active - 1);
options.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-index]");
  if (b) focus(+b.dataset.index);
});
addEventListener("keydown", (e) => {
  if (
    document.getElementById("controlDialog").open ||
    e.target.closest("input,textarea,select")
  )
    return;
  if (e.key === "ArrowRight") {
    e.preventDefault();
    focus(active < 0 ? 0 : active + 1);
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    focus(active - 1);
  }
  if (e.key === "Escape") overview();
});
canvas.addEventListener("click", (e) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const rect = canvas.getBoundingClientRect();
  if (
    avatarHit &&
    Math.hypot(
      e.clientX - rect.left - avatarHit.x,
      e.clientY - rect.top - avatarHit.y,
    ) < avatarHit.radius
  ) {
    guideHelp();
    return;
  }
  if (mode === "intro") overview();
  const r = canvas.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top;
  let best = null;
  for (const h of hotspots) {
    const dist = Math.hypot(x - h.x, y - h.y);
    if (dist < Math.max(34, h.radius) && (!best || dist < best.dist))
      best = { i: h.i, dist };
  }
  if (best) focus(best.i);
});
