// checklists.js | Deshabilitado - Usar solo validación de formulario
// Los checklists fueron removidos. El control se marca completo al guardar válido.

const CONTROL_CHECKLISTS = {};
const CHECKLIST_STORAGE = "cooperativa-iso27001-checklists-v1";
let checklistsData = {};

function getControlChecklist(controlCode) {
  return null; // Checklists deshabilitados
}

function getChecklistProgress(controlCode) {
  return { total: 0, completed: 0, percentage: 0 };
}

function toggleChecklistTask(controlCode, taskId) {
  // No-op
}

function persistChecklists() {
  // No-op
}

function renderChecklistUI(controlCode) {
  // No renderizar checklist
  const container = document.getElementById("checklistContainer");
  if (container) container.innerHTML = "";
}

function toggleAllTasks(controlCode, markAll, silent = false) {
  // No-op
}

function renderChecklistBar(controlCode) {
  return "";
}

function resetChecklistContainer() {
  const container = document.getElementById("checklistContainer");
  if (container) container.innerHTML = "";
}

