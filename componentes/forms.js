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
            let progressBar = "";
            
            // Si es un control completo, mostrar 100%
            if (state === "completa") {
              progressBar = `
                <div class="control-checklist-progress" title="Control completado - 100%">
                  <div class="checklist-progress-bar" style="width: 100%"></div>
                  <span class="checklist-progress-text">100%</span>
                </div>
              `;
            } 
            // Si hay checklist, mostrar su progreso
            else if (typeof getChecklistProgress === "function") {
              const checklistProgress = getChecklistProgress(control.code);
              if (checklistProgress && checklistProgress.total > 0) {
                // Control con checklist: mostrar % del checklist
                progressBar = `
                  <div class="control-checklist-progress" title="${checklistProgress.completed}/${checklistProgress.total} tareas completadas">
                    <div class="checklist-progress-bar" style="width: ${checklistProgress.percentage}%"></div>
                    <span class="checklist-progress-text">${checklistProgress.percentage}%</span>
                  </div>
                `;
              } else {
                // Control sin checklist: calcular % basado en datos y validez
                const record = records[control.code];
                let percentage = 0;
                
                if (record) {
                  // Tiene datos guardados: evaluar si está bien completado
                  if (record.draft) {
                    percentage = 25; // Borrador
                  } else if (record.cooperative && record.owner && record.status && record.status !== "Sin evaluar") {
                    percentage = 75; // Datos principales completos
                  } else if (record.cooperative && record.owner) {
                    percentage = 50; // Datos básicos completos
                  } else {
                    percentage = 25; // Datos incompletos
                  }
                } else {
                  percentage = 0; // Sin datos
                }
                
                progressBar = `
                  <div class="control-checklist-progress" title="${percentage}% avance">
                    <div class="checklist-progress-bar" style="width: ${percentage}%"></div>
                    <span class="checklist-progress-text">${percentage}%</span>
                  </div>
                `;
              }
            }
            
            return `<button type="button" class="control-entry state-${state}" data-code="${safe(control.code)}" data-state="${state}"><span class="control-code">${control.code}</span><span class="control-name">${safe(control.title)}</span><span class="control-theme"><i style="background:${theme.color}"></i>${safe(theme.short)}</span>${progressBar}<span class="control-state">${state === "completa" ? "Completa" : state === "borrador" ? "Borrador" : state === "guardada" ? "Guardada" : "Abrir"}</span></button>`;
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

// BACKUP Y RESTORE - Sistema de respaldo de datos
function createBackup() {
  const backup = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    system: "SGSI - ISO/IEC 27001:2022",
    data: {
      forms: records,
      checklists: typeof checklistsData !== "undefined" ? checklistsData : {},
    },
  };
  return backup;
}

function downloadBackup() {
  try {
    const backup = createBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    
    // Formato de nombre: sgsi-backup-2024-12-15-14-30-45.json
    const now = new Date();
    const dateStr = now.toISOString().replace(/[:.]/g, "-").split("T")[0];
    const timeStr = now.toISOString().split("T")[1].split(".")[0].replace(/:/g, "-");
    a.download = `sgsi-backup-${dateStr}-${timeStr}.json`;
    
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    
    showSuccess("✓ Respaldo descargado exitosamente", 3000);
    setText("saveStatus", "✓ Respaldo descargado");
    return true;
  } catch (e) {
    showError("⚠ No se pudo descargar el respaldo", 3000);
    console.error(e);
    return false;
  }
}

function restoreBackup(file) {
  if (!file) {
    showError("⚠ Selecciona un archivo de respaldo", 3000);
    return false;
  }

  if (!file.name.includes("sgsi-backup") || !file.name.endsWith(".json")) {
    showError("⚠ El archivo debe ser un respaldo SGSI válido", 3000);
    return false;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const backup = JSON.parse(e.target.result);

      // Validar estructura
      if (!backup.data || !backup.data.forms) {
        showError("⚠ Archivo de respaldo corrupto o inválido", 3000);
        return;
      }

      // Confirmar antes de restaurar
      const confirmed = confirm(
        `Se restaurarán ${Object.keys(backup.data.forms).length} formularios y ${Object.keys(backup.data.checklists || {}).length} checklists.\n\n¿Deseas continuar? Esta acción no se puede deshacer.`,
      );

      if (!confirmed) return;

      // Restaurar datos
      records = backup.data.forms;
      if (typeof checklistsData !== "undefined" && backup.data.checklists) {
        checklistsData = backup.data.checklists;
        try {
          localStorage.setItem(
            "cooperativa-iso27001-checklists-v1",
            JSON.stringify(checklistsData),
          );
        } catch (err) {
          console.warn("No se pudo restaurar checklists", err);
        }
      }

      // Guardar formularios
      try {
        localStorage.setItem(STORAGE, JSON.stringify(records));
      } catch (err) {
        console.error("No se pudo guardar formularios restaurados", err);
        showError("⚠ Error al guardar formularios restaurados", 3000);
        return;
      }

      // Actualizar UI
      renderControls();
      if (typeof refreshMetrics === "function") refreshMetrics();
      
      showSuccess(
        `✓ Respaldo restaurado: ${Object.keys(records).length} formularios`,
        4000,
      );
      setText(
        "saveStatus",
        `✓ Restaurado ${Object.keys(records).length} formularios y ${Object.keys(backup.data.checklists || {}).length} checklists`,
      );

      // Cerrar cualquier diálogo abierto
      if (dialog.open) dialog.close();
    } catch (error) {
      showError("⚠ Error al leer el respaldo: " + error.message, 3000);
      console.error("Restore error:", error);
    }
  };

  reader.onerror = () => {
    showError("⚠ Error al leer el archivo", 3000);
  };

  reader.readAsText(file);
  return true;
}

// Iniciar respaldo automático cada vez que se guarda
const originalPersist = persist;
persist = function () {
  const result = originalPersist();
  if (result) {
    // Guardar timestamp del último respaldo automático
    try {
      const lastBackup = {
        timestamp: new Date().toISOString(),
        forms: Object.keys(records).length,
      };
      localStorage.setItem(
        "cooperativa-iso27001-last-backup",
        JSON.stringify(lastBackup),
      );
    } catch (e) {
      // Silent fail
    }
  }
  return result;
};

function getLastBackupInfo() {
  try {
    const info = JSON.parse(
      localStorage.getItem("cooperativa-iso27001-last-backup") || "{}",
    );
    if (info.timestamp) {
      const date = new Date(info.timestamp);
      const timeAgo = Math.round((Date.now() - date.getTime()) / 1000 / 60);
      if (timeAgo < 60) return `Hace ${timeAgo} minutos`;
      const hours = Math.round(timeAgo / 60);
      if (hours < 24) return `Hace ${hours} horas`;
      const days = Math.round(hours / 24);
      return `Hace ${days} días`;
    }
  } catch (e) {
    // Silent fail
  }
  return "Nunca";
}

function updateBackupStatus() {
  const backupInfo = document.getElementById("backupInfo");
  if (backupInfo) {
    backupInfo.textContent = getLastBackupInfo();
  }
}
