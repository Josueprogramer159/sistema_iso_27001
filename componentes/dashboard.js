// dashboard.js | Cooperativa Segura - Grupo 1
let active = -1;
let statusFilter = "todos";

function setText(id, text) {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
}

function guideSay(text) {
  const banner = document.getElementById("noticeBanner");
  if (!banner) return;
  banner.hidden = !text;
  banner.textContent = text || "";
}

function nextPending() {}

function updateNav() {
  document.querySelectorAll("[data-pillar]").forEach((el) => {
    const key = el.dataset.pillar;
    el.classList.toggle("active", key === "all" ? active < 0 : Number(key) === active);
  });
  document.querySelectorAll("[data-filter]").forEach((el) => {
    el.classList.toggle("on", el.dataset.filter === statusFilter);
  });
}

function describePanel() {
  const panel = document.getElementById("panel");
  if (panel) panel.classList.toggle("all-pillars", active < 0);
  if (active < 0) {
    const total = DATA.reduce((sum, theme) => sum + theme.controls.length, 0);
    setText("panelKicker", `Anexo A · ${total} controles`);
    setText("panelTitle", "Todos los controles");
    setText(
      "panelDesc",
      "Filtra por pilar, estado o código. Las fichas se completan en orden, de A.5.1 en adelante.",
    );
    return;
  }
  const theme = DATA[active];
  setText("panelKicker", `Pilar 0${active + 1} · ${theme.controls.length} controles`);
  setText("panelTitle", theme.title);
  setText("panelDesc", theme.desc);
}

function focus(i) {
  if (i < 0 || i >= DATA.length) return;
  active = i;
  updateNav();
  describePanel();
  if (typeof renderControls === "function") renderControls();
}

function overview() {
  active = -1;
  updateNav();
  describePanel();
  if (typeof renderControls === "function") renderControls();
}

function applyFilter(value) {
  statusFilter = value;
  updateNav();
  if (typeof renderControls === "function") renderControls();
}

function mountPillars() {
  const total = DATA.reduce((sum, theme) => sum + theme.controls.length, 0);
  const nav = document.getElementById("pillarNav");
  nav.innerHTML =
    `<button type="button" class="pillar" data-pillar="all">
      <span class="pillar-index">00</span>
      <span class="pillar-copy"><b>Vista general</b><small>${total} controles</small></span>
      <span class="pillar-meter"><i id="pillarBarAll"></i></span>
      <span class="pillar-pct" id="pillarPctAll">0%</span>
    </button>` +
    DATA.map(
      (theme, index) =>
        `<button type="button" class="pillar" data-pillar="${index}" style="--pillar:${theme.color}">
          <span class="pillar-index">0${index + 1}</span>
          <span class="pillar-copy"><b>${theme.short}</b><small>${theme.controls.length} controles</small></span>
          <span class="pillar-meter"><i id="pillarBar${index}"></i></span>
          <span class="pillar-pct" id="pillarPct${index}">0%</span>
        </button>`,
    ).join("");
}

function refreshMetrics() {
  if (typeof recordComplete !== "function") return;
  const all = DATA.flatMap((theme) => theme.controls);
  const complete = all.filter((control) => recordComplete(control.code)).length;
  const drafts = all.filter(
    (control) => records[control.code]?.draft && !recordComplete(control.code),
  ).length;
  const pct = all.length ? Math.round((complete / all.length) * 100) : 0;
  setText("kpiTotal", String(all.length));
  setText("kpiComplete", String(complete));
  setText("kpiPending", String(all.length - complete));
  setText("kpiDraft", String(drafts));
  setText("kpiProgress", `${pct}% de la secuencia`);
  const bar = document.getElementById("progressBar");
  if (bar) bar.style.width = `${pct}%`;
  const next = typeof nextIncomplete === "function" ? nextIncomplete() : null;
  setText(
    "nextLabel",
    next ? `${next.code} · ${next.title}` : "Secuencia completa",
  );
  const allBar = document.getElementById("pillarBarAll");
  if (allBar) allBar.style.width = `${pct}%`;
  setText("pillarPctAll", `${pct}%`);
  DATA.forEach((theme, index) => {
    const done = theme.controls.filter((control) =>
      recordComplete(control.code),
    ).length;
    const themePct = Math.round((done / theme.controls.length) * 100);
    const themeBar = document.getElementById("pillarBar" + index);
    if (themeBar) themeBar.style.width = `${themePct}%`;
    setText("pillarPct" + index, `${themePct}%`);
  });
}

mountPillars();
document.getElementById("pillarNav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-pillar]");
  if (!button) return;
  if (button.dataset.pillar === "all") overview();
  else focus(Number(button.dataset.pillar));
});
document.getElementById("statusFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (button) applyFilter(button.dataset.filter);
});
document.querySelector(".kpis").addEventListener("click", (event) => {
  const card = event.target.closest("[data-filter]");
  if (card) applyFilter(card.dataset.filter);
});
addEventListener("keydown", (event) => {
  if (
    document.getElementById("controlDialog").open ||
    event.target.closest("input,textarea,select")
  )
    return;
  if (event.key === "ArrowRight") {
    event.preventDefault();
    focus(active < 0 ? 0 : Math.min(DATA.length - 1, active + 1));
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    if (active <= 0) overview();
    else focus(active - 1);
  }
  if (event.key === "Home") {
    event.preventDefault();
    overview();
  }
});

// Actualizar contador de formularios guardados
function updateSavedFormsCount() {
  const countElement = document.getElementById("completedCount");
  if (!countElement) return;
  
  let totalSaved = 0;
  
  DATA.forEach((theme) => {
    theme.controls.forEach((control) => {
      const record = records[control.code];
      if (record && record.demo !== "yes") {
        totalSaved++;
      }
    });
  });
  
  countElement.textContent = totalSaved > 0 ? `${totalSaved} formularios` : "0 formularios";
}

// Interceptar renderControls para actualizar el contador
const originalRenderControls = typeof renderControls === "function" ? renderControls : () => {};
renderControls = function() {
  originalRenderControls();
  updateSavedFormsCount();
};

// Click handler para abrir panel de formularios guardados
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("completedToggle");
  
  if (toggle) {
    toggle.addEventListener("click", () => {
      if (typeof showSavedFormsPanel === "function") {
        showSavedFormsPanel();
      }
    });
  }
});
