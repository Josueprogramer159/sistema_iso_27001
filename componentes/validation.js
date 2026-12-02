// Field validation and sequential completion are application rules, not ISO requirements.
const ORDER = DATA.flatMap((theme) => theme.controls);
const NAME_FIELDS = new Set(["owner", "reviewer", "actionOwner"]);
const OPTIONAL_NA = new Set([
  "implementation",
  "evidence",
  "improvement",
  "actionOwner",
  "deadline",
]);
function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Helper para detectar repetición excesiva
function hasExcessiveRepetition(str, minReps = 5) {
  return new RegExp(`(.)\\1{${minReps - 1},}`, 'u').test(str);
}

function validateValues(values) {
  const errors = {};
  const na = values.applicability === "No aplica";
  for (const [key, label, type, choices] of FIELDS) {
    const value = String(values[key] ?? "").trim();
    if (na && OPTIONAL_NA.has(key) && !value) continue;
    if (!value) {
      errors[key] = `Completa «${label}».`;
      continue;
    }
    if (
      type === "select" &&
      (!choices.includes(value) ||
        ["Por evaluar", "Sin evaluar"].includes(value))
    )
      errors[key] = "Selecciona una opción de evaluación válida.";
    else if (type === "date") {
      const date = new Date(value + "T12:00:00Z");
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value ||
        value < "2000-01-01" ||
        value > "2100-12-31"
      )
        errors[key] = "Introduce una fecha real entre 2000 y 2100.";
    } else if (key === "revision" && !/^\d{1,3}$/.test(value))
      errors[key] = "Introduce un número entero de 0 a 999.";
    else if (NAME_FIELDS.has(key)) {
      // Validación mejorada: ≥5 letras válidas, sin repetición excesiva
      const nameValue = value.replace(/[^\p{L}\p{M}]/gu, "");
      if (nameValue.length < 5) {
        errors[key] = "El nombre debe tener al menos 5 letras válidas.";
      } else if (!/^[\p{L}\p{M} .''\-()]+$/u.test(value)) {
        errors[key] = "Usa solo letras, espacios, puntos, apóstrofos, guiones o paréntesis.";
      } else if (hasExcessiveRepetition(value, 5)) {
        errors[key] = "El nombre tiene caracteres repetidos. Verifica que sea válido.";
      }
    } else if (type === "textarea") {
      // Validación mejorada: ≥20 caracteres, sin ser repetitivo
      if (value.length < 20) {
        errors[key] = "Describe este campo con al menos 20 caracteres.";
      } else if (hasExcessiveRepetition(value, 10)) {
        errors[key] = "El contenido parece ser texto repetitivo. Proporciona una descripción válida.";
      }
    } else if (
      key === "cooperative" &&
      (!/[\p{L}]/u.test(value) || value.length < 3)
    )
      errors[key] =
        "Introduce el nombre de la cooperativa (mínimo 3 caracteres).";
    if (value.length > (type === "textarea" ? 6000 : 180))
      errors[key] = "El contenido supera el límite permitido.";
  }
  if (values.date > todayLocal())
    errors.date = "La evaluación no puede tener una fecha futura.";
  if (values.deadline && values.date && values.deadline < values.date)
    errors.deadline =
      "La fecha objetivo no puede ser anterior a la evaluación.";
  if (na && values.status !== "No aplica")
    errors.status =
      "Para un control excluido selecciona «No aplica» y justifica la decisión.";
  if (!na && values.status === "No aplica")
    errors.status = "Este estado solo corresponde a controles no aplicables.";
  return errors;
}
function recordComplete(code) {
  const r = records[code];
  return !!r && r.demo !== "yes" && Object.keys(validateValues(r)).length === 0;
}
function nextIncomplete() {
  return ORDER.find((c) => !recordComplete(c.code));
}
function canOpen(code) {
  const target = ORDER.findIndex((c) => c.code === code);
  return (
    target >= 0 && ORDER.slice(0, target).every((c) => recordComplete(c.code))
  );
}
function configureValidation() {
  const values = readForm(),
    na = values.applicability === "No aplica";
  for (const [key, , type] of FIELDS) {
    const el = controlForm.elements.namedItem(key);
    if (!el) continue;
    el.required = !(na && OPTIONAL_NA.has(key));
    el.maxLength = type === "textarea" ? 6000 : 180;
    if (type === "date") {
      el.min = "2000-01-01";
      el.max = key === "date" ? todayLocal() : "2100-12-31";
      if (key === "deadline" && values.date) el.min = values.date;
    }
    if (NAME_FIELDS.has(key)) {
      el.pattern = "[\\p{L}\\p{M} .''\\-()]+";
      el.autocomplete = "name";
    }
    if (key === "revision") {
      el.type = "number";
      el.min = "0";
      el.max = "999";
      el.step = "1";
      el.inputMode = "numeric";
    }
  }
}
function showValidation(report = false) {
  configureValidation();
  const errors = validateValues(readForm());
  for (const [key] of FIELDS) {
    const el = controlForm.elements.namedItem(key);
    if (!el) continue;
    el.setCustomValidity(errors[key] || "");
    el.setAttribute("aria-invalid", String(!!errors[key]));
    let note = document.getElementById("error-" + key);
    if (!note) {
      note = document.createElement("small");
      note.id = "error-" + key;
      note.className = "field-error";
      el.after(note);
      el.setAttribute("aria-describedby", note.id);
    }
    note.textContent = errors[key] || "";
  }
  if (report && Object.keys(errors).length) {
    setText(
      "saveStatus",
      "Revisa los campos señalados. La siguiente ficha sigue bloqueada.",
    );
    controlForm.reportValidity();
  }
  return Object.keys(errors).length === 0;
}
const unvalidatedOpen = openControl;
openControl = function (code) {
  if (!canOpen(code)) {
    const next = nextIncomplete();
    guideSay(
      `Primero completa y guarda ${next.code}: ${next.title}. El orden de las fichas es una regla de esta aplicación.`,
    );
    document.getElementById("sequenceStatus").textContent =
      `Ficha bloqueada. Pendiente: ${next.code} · ${next.title}`;
    return false;
  }
  if (dialog.open && currentControl?.code !== code) {
    if (demoActive) restoreDemo();
    if (dirty && !persist()) return false;
    dialog.close();
  }
  unvalidatedOpen(code);
  configureValidation();
  document.getElementById("sequenceStatus").textContent =
    `Evaluando ${code}. Guarda la ficha completa para desbloquear la siguiente.`;
  return true;
};
const unvalidatedPersist = persist;
persist = function () {
  if (demoActive) return unvalidatedPersist();
  if (!showValidation(true)) return false;
  const ok = unvalidatedPersist();
  if (ok) {
    // Si el formulario es válido y el control tiene checklist, marcar todas las tareas
    if (currentControl && typeof getControlChecklist === "function" && typeof toggleAllTasks === "function") {
      const checklist = getControlChecklist(currentControl.code);
      if (checklist) {
        // Marcar todas las tareas automáticamente al guardar válido
        toggleAllTasks(currentControl.code, true, true); // true = silent (sin toast)
      }
    }
    
    const next = nextIncomplete();
    document.getElementById("sequenceStatus").textContent = next
      ? `Siguiente ficha: ${next.code} · ${next.title}`
      : "Las 93 fichas están completas. Esto no demuestra por sí solo conformidad con la norma.";
  }
  return ok;
};
const oldRenderControls = renderControls;
renderControls = function () {
  oldRenderControls();
  document.querySelectorAll(".control-entry").forEach((b) => {
    const locked = !canOpen(b.dataset.code);
    b.setAttribute("aria-disabled", String(locked));
    b.classList.toggle("locked", locked);
    if (locked) b.querySelector(".control-state").textContent = "Bloqueado";
    else if (!recordComplete(b.dataset.code))
      b.querySelector(".control-state").textContent = "Completar →";
  });
  const scope = active < 0 ? ORDER : DATA[active].controls;
  const count = scope.filter((c) => recordComplete(c.code)).length;
  const summary = document.getElementById("controlSummary");
  if (summary) summary.textContent += ` · ${count} completas`;
};
nextPending = function () {
  const c = nextIncomplete();
  if (!c) {
    guideSay(
      "Las 93 fichas están completas. Revisa evidencias, aplicabilidad y resultados.",
    );
    return;
  }
  const i = DATA.findIndex((d) => d.controls.some((x) => x.code === c.code));
  if (active !== i) focus(i);
  openControl(c.code);
};
document.getElementById("guidePending").onclick = nextPending;
controlForm.noValidate = true;
controlForm.addEventListener("input", () => {
  if (!demoActive) showValidation(false);
});
controlForm.addEventListener("change", () => {
  if (!demoActive) showValidation(false);
});
controlForm.addEventListener("keydown", (e) => {
  if (
    e.target.name === "revision" &&
    ["e", "E", "+", "-", ". ", ".", ","].includes(e.key)
  )
    e.preventDefault();
});
const beforeValidatedExport = exportControlPdf;
exportControlPdf = function () {
  if (!demoActive && !showValidation(true)) return;
  beforeValidatedExport();
};
document.getElementById("exportControl").onclick = exportControlPdf;
// Drafts may be retained without unlocking subsequent controls.
const draftClose = closeControl;
closeControl = function () {
  if (demoActive) restoreDemo();
  if (!demoActive && dirty && !showValidation(false)) {
    try {
      records[currentControl.code] = {
        ...readForm(),
        savedAt: new Date().toISOString(),
        draft: true,
      };
      localStorage.setItem(STORAGE, JSON.stringify(records));
      dirty = false;
      renderControls();
      dialog.close();
      setText(
        "sequenceStatus",
        "Borrador conservado. Complétalo para desbloquear la siguiente ficha.",
      );
      return;
    } catch (e) {
      setText(
        "saveStatus",
        "No se pudo conservar el borrador. Mantén la ficha abierta.",
      );
      return;
    }
  }
  draftClose();
};
document.getElementById("closeForm").onclick = closeControl;

// Stop invalid typing and pasting, and still validate saved/programmatic values.
function allowedTypedValue(field, value) {
  if (NAME_FIELDS.has(field.name)) return /^[\p{L}\p{M} .''\-()]*$/u.test(value);
  if (field.name === "revision") return /^\d*$/.test(value);
  return true;
}
controlForm.addEventListener("beforeinput", (event) => {
  if (event.data && !allowedTypedValue(event.target, event.data)) {
    event.preventDefault();
    setText("saveStatus", "Este campo no admite esos caracteres. Revisa el tipo de dato indicado.");
  }
});
controlForm.addEventListener("paste", (event) => {
  if (!allowedTypedValue(event.target, event.clipboardData.getData("text"))) {
    event.preventDefault();
    setText("saveStatus", "El contenido pegado no corresponde al tipo de dato de este campo.");
  }
});

// VALIDACIÓN DE COHERENCIA ENTRE CAMPOS
function validateCoherence(values) {
  const warnings = [];
  
  // Si estado es "Verificado", debe haber evidencias
  if (values.status === "Verificado") {
    const evidence = String(values.evidence ?? "").trim();
    if (!evidence || evidence.length < 15) {
      warnings.push({
        field: "evidence",
        type: "warning",
        message: "⚠ Control marcado como Verificado pero sin evidencias claras.",
      });
    }
    const findings = String(values.findings ?? "").trim();
    if (!findings || findings.length < 15) {
      warnings.push({
        field: "findings",
        type: "warning",
        message: "⚠ Control Verificado pero sin resultado de revisión documentado.",
      });
    }
  }
  
  // Si hay riesgo alto, debe haber acción de mejora
  if (values.risk && values.risk.length > 100) {
    // Asumimos que riesgo largo = alto riesgo
    const improvement = String(values.improvement ?? "").trim();
    if (!improvement || improvement.length < 15) {
      warnings.push({
        field: "improvement",
        type: "warning",
        message: "⚠ Se identificó riesgo importante pero sin acción de mejora correspondiente.",
      });
    }
  }
  
  // Si aplicabilidad es "No aplica", debe haber justificación
  if (values.applicability === "No aplica") {
    const justification = String(values.justification ?? "").trim();
    if (!justification || justification.length < 20) {
      warnings.push({
        field: "justification",
        type: "error",
        message: "⚠ Debes justificar por qué el control no aplica.",
      });
    }
  }
  
  // Si deadline < date, es un error lógico
  if (values.deadline && values.date && values.deadline < values.date) {
    warnings.push({
      field: "deadline",
      type: "error",
      message: "⚠ Fecha objetivo anterior a la evaluación. Revisa las fechas.",
    });
  }
  
  // Si implementación está vacía pero estado es "Implementado"
  if (values.status === "Implementado") {
    const implementation = String(values.implementation ?? "").trim();
    if (!implementation || implementation.length < 15) {
      warnings.push({
        field: "implementation",
        type: "warning",
        message: "⚠ Estado Implementado pero sin describir las medidas.",
      });
    }
  }
  
  return warnings;
}

function showCoherenceWarnings() {
  const values = readForm();
  const warnings = validateCoherence(values);
  
  // Limpiar warnings anteriores
  document.querySelectorAll(".coherence-warning").forEach((el) => el.remove());
  
  // Mostrar nuevos warnings
  warnings.forEach((warning) => {
    const el = controlForm.elements.namedItem(warning.field);
    if (!el) return;
    
    const warningEl = document.createElement("small");
    warningEl.className = `coherence-warning warning-${warning.type}`;
    warningEl.textContent = warning.message;
    el.after(warningEl);
  });
  
  // Mostrar resumen en saveStatus si hay advertencias
  if (warnings.length > 0) {
    const errorCount = warnings.filter((w) => w.type === "error").length;
    const warningCount = warnings.filter((w) => w.type === "warning").length;
    let summary = "";
    if (errorCount > 0) summary += `${errorCount} error(s) lógico(s) · `;
    if (warningCount > 0) summary += `${warningCount} advertencia(s)`;
    if (summary) {
      setText("saveStatus", `⚠ ${summary}`);
    }
  }
}

// Interceptar showValidation para agregar validación de coherencia
const originalShowValidation = showValidation;
showValidation = function(report = false) {
  const result = originalShowValidation(report);
  showCoherenceWarnings();
  return result;
};

