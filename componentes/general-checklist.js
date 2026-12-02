// general-checklist.js | Checklist General del Formulario

const GENERAL_CHECKLIST_STORAGE = "cooperativa-iso27001-general-checklist-v1";
let generalChecklistData = {};

// Cargar datos guardados
try {
  const raw = JSON.parse(localStorage.getItem(GENERAL_CHECKLIST_STORAGE) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    generalChecklistData = raw;
  }
} catch (e) {
  console.warn("No se pudo cargar checklist general guardado");
}

function isControlMarkedAsComplete(controlCode) {
  return generalChecklistData[controlCode] || false;
}

function toggleControlComplete(controlCode) {
  generalChecklistData[controlCode] = !generalChecklistData[controlCode];
  persistGeneralChecklist();
  return generalChecklistData[controlCode];
}

function persistGeneralChecklist() {
  try {
    localStorage.setItem(GENERAL_CHECKLIST_STORAGE, JSON.stringify(generalChecklistData));
  } catch (e) {
    console.error("No se pudo guardar checklist general", e);
  }
}

function initializeGeneralChecklist(controlCode) {
  const checkbox = document.getElementById("generalComplete");
  if (!checkbox) return;
  
  // Restaurar estado guardado
  const isComplete = isControlMarkedAsComplete(controlCode);
  checkbox.checked = isComplete;
  
  // Event listener
  checkbox.removeEventListener("change", handleGeneralChecklistChange);
  checkbox.addEventListener("change", () => handleGeneralChecklistChange(controlCode));
}

function handleGeneralChecklistChange(controlCode) {
  const checkbox = document.getElementById("generalComplete");
  if (!checkbox) return;
  
  const newState = toggleControlComplete(controlCode);
  
  if (newState) {
    showSuccess("✓ Control marcado como completamente listo para auditoría", 3000);
  } else {
    showInfo("Control desmarcado", 2000);
  }
}

function resetGeneralChecklist() {
  const checkbox = document.getElementById("generalComplete");
  if (checkbox) {
    checkbox.checked = false;
    checkbox.removeEventListener("change", handleGeneralChecklistChange);
  }
}
