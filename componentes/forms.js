// forms.js | Cooperativa Segura - Grupo 1
const dialog = document.getElementById("controlDialog"),
  controlForm = document.getElementById("controlForm");
const STORAGE = "cooperativa-iso27001-formats-v1";
let records = {},
  storageOk = true,
  currentControl = null,
  currentTheme = null,
  dirty = false,
  lastFocus = null;
try {
  const raw = JSON.parse(localStorage.getItem(STORAGE) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) records = raw;
} catch (e) {
  storageOk = false;
}
const FIELDS = [
  ["revision", "Número de revisión", "number"],
  ["cooperative", "Nombre de la empresa", "text"],
  ["owner", "Responsable del control", "text"],
  [
    "applicability",
    "Aplicabilidad",
    "select",
    ["Por evaluar", "Aplica", "No aplica"],
  ],
  [
    "status",
    "Estado de implementación",
    "select",
    [
      "Sin evaluar",
      "Pendiente",
      "En proceso",
      "Implementado",
      "Verificado",
      "No aplica",
    ],
  ],
  ["date", "Fecha de evaluación", "date"],
  ["reviewer", "Evaluado por", "text"],
  ["scope", "Proceso, sistema o activo incluido", "textarea"],
  ["justification", "Justificación de aplicabilidad / exclusión", "textarea"],
  ["risk", "Riesgo identificado y posibles causas", "textarea"],
  ["implementation", "Medidas implementadas en la cooperativa", "textarea"],
  ["evidence", "Evidencias: referencia, ubicación o enlace", "textarea"],
  ["findings", "Resultado de revisión / hallazgos", "textarea"],
  ["improvement", "Acción de mejora", "textarea"],
  ["actionOwner", "Responsable de la acción", "text"],
  ["deadline", "Fecha objetivo", "date"],
  ["verification", "Método y resultado de verificación", "textarea"],
];
function safe(v) {
  return String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function controlState(code) {
  const saved = records[code];
  if (saved?.draft) return "borrador";
  if (typeof recordComplete === "function" && recordComplete(code))
    return "completa";
  if (saved) return "guardada";
  return "pendiente";
}
function renderControls() {
  const query = document
    .getElementById("controlSearch")
    .value.trim()
    .toLocaleLowerCase("es");
  const themes = active < 0 ? DATA : [DATA[active]];
  const pool = themes.flatMap((theme) => theme.controls);
  const items = themes.flatMap((theme) =>
    theme.controls
      .filter((control) =>
        (control.code + " " + control.title + " " + theme.title)
          .toLocaleLowerCase("es")
          .includes(query),
      )
      .filter((control) => {
        const state = controlState(control.code);
        if (statusFilter === "completas") return state === "completa";
        if (statusFilter === "borradores") return state === "borrador";
        if (statusFilter === "pendientes") return state !== "completa";
        return true;
      })
      .map((control) => ({ control, theme, state: controlState(control.code) })),
  );
  const saved = pool.filter((control) => records[control.code]).length;
  setText(
    "controlSummary",
    `${items.length} en esta vista · ${saved} con registro`,
  );
  document.getElementById("controlList").innerHTML = items.length
    ? items
        .map(
          ({ control, theme, state }) => {
            const checklistProgress = typeof getChecklistProgress === "function" ? getChecklistProgress(control.code) : null;
            const checklistBar = checklistProgress && checklistProgress.total > 0 ? `
              <div class="control-checklist-progress" title="${checklistProgress.completed}/${checklistProgress.total} tareas completadas">
                <div class="checklist-progress-bar" style="width: ${checklistProgress.percentage}%"></div>
                <span class="checklist-progress-text">${checklistProgress.percentage}%</span>
              </div>
            ` : "";
            return `<button type="button" class="control-entry state-${state}" data-code="${safe(control.code)}" data-state="${state}"><span class="control-code">${control.code}</span><span class="control-name">${safe(control.title)}</span><span class="control-theme"><i style="background:${theme.color}"></i>${safe(theme.short)}</span>${checklistBar}<span class="control-state">${state === "completa" ? "Completa" : state === "borrador" ? "Borrador" : state === "guardada" ? "Guardada" : "Abrir"}</span></button>`;
          }
        )
        .join("")
    : '<div class="empty-state">Ningún control coincide con la búsqueda o el filtro.</div>';
}
function openControl(code) {
  const theme = DATA.find((d) => d.controls.some((c) => c.code === code));
  if (!theme) return;
  currentTheme = theme;
  currentControl = theme.controls.find((c) => c.code === code);
  const r = records[code] || {};
  lastFocus = document.activeElement;
  setText("formCode", `${code} · Formato individual`);
  setText("formTitle", currentControl.title);
  setText("formTheme", `${theme.title} · ISO/IEC 27001:2022 · Anexo A`);
  setText("controlExample", currentControl.example);
  setText("controlEvidence", currentControl.evidence);
  document.getElementById("formFields").innerHTML = FIELDS.map(
    ([key, label, type, choices]) =>
      `<label class="field ${type === "textarea" ? "wide" : ""}" for="field-${key}">${label}${type === "textarea" ? `<textarea id="field-${key}" name="${key}">${safe(r[key])}</textarea>` : type === "select" ? `<select id="field-${key}" name="${key}">${choices.map((choice) => `<option ${choice === (r[key] || choices[0]) ? "selected" : ""}>${safe(choice)}</option>`).join("")}</select>` : `<input id="field-${key}" name="${key}" type="${type}" value="${safe(r[key])}">`}</label>`,
  ).join("");
  
  // Renderizar checklist si existe para este control
  if (typeof renderChecklistUI === "function" && getControlChecklist(code)) {
    renderChecklistUI(code);
  }
  
  dirty = false;
  setText(
    "saveStatus",
    r.savedAt
      ? "Guardado: " + new Date(r.savedAt).toLocaleString("es")
      : "Formato vacío · Completa los datos de tu empresa",
  );
  dialog.showModal();
  dialog.scrollTop = 0;
  document.getElementById("closeForm").focus();
}
function readForm() {
  return Object.fromEntries(new FormData(controlForm));
}
function persist() {
  if (!currentControl) return false;
  const record = { ...readForm(), savedAt: new Date().toISOString() };
  const next = { ...records, [currentControl.code]: record };
  try {
    localStorage.setItem(STORAGE, JSON.stringify(next));
    records = next;
    storageOk = true;
    dirty = false;
    
    // Formato de fecha y hora completa
    const now = new Date();
    const dateStr = now.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const timeStr = now.toLocaleTimeString("es-ES");
    const fullDateTime = `${dateStr} ${timeStr}`;
    
    showSuccess("✓ Guardado Éxito", 3000);
    setText(
      "saveStatus",
      `✓ Guardado Éxito · ${fullDateTime}`,
    );
    renderControls();
    
    // Mostrar panel de formularios guardados
    showSavedFormsPanel();
    
    return true;
  } catch (e) {
    storageOk = false;
    showError("⚠ No se pudo guardar. Exporta la ficha para conservarla.", 4000);
    setText(
      "saveStatus",
      "⚠ No se pudo guardar. Exporta la ficha para conservarla.",
    );
    return false;
  }
}
function downloadJson(payload, name) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function closeControl() {
  if (dirty && !persist()) return;
  if (typeof resetChecklistContainer === "function") {
    resetChecklistContainer();
  }
  dialog.close();
  if (lastFocus?.isConnected) lastFocus.focus();
}
controlForm.addEventListener("submit", (e) => {
  e.preventDefault();
  persist();
});
controlForm.addEventListener("input", () => {
  dirty = true;
  setText("saveStatus", "Cambios pendientes · Completa y guarda para avanzar");
});
document.getElementById("closeForm").onclick = closeControl;
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeControl();
});
document
  .getElementById("controlSearch")
  .addEventListener("input", () => renderControls());
document.getElementById("controlList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-code]");
  if (b) openControl(b.dataset.code);
});
document.getElementById("exportControl").onclick = () => {
  downloadJson(
    {
      standard: "ISO/IEC 27001:2022",
      theme: currentTheme.title,
      code: currentControl.code,
      title: currentControl.title,
      example: currentControl.example,
      suggestedEvidence: currentControl.evidence,
      values: readForm(),
    },
    `formato-${currentControl.code}.json`,
  );
  showSuccess("✓ Ficha exportada en JSON con toda la información", 3000);
  setText("saveStatus", "✓ Ficha exportada en JSON con toda la información");
};
const exportAll = document.createElement("button");
exportAll.className = "export-btn";
exportAll.textContent = "Exportar formatos guardados";
document.querySelector(".foot").append(exportAll);
exportAll.onclick = () =>
  downloadJson(
    {
      standard: "ISO/IEC 27001:2022",
      exportedAt: new Date().toISOString(),
      records,
    },
    "cooperativa-formatos-93-controles.json",
  );
addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
