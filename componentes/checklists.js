// checklists.js | Sistema de Checklists por Control
// Define las subtareas recomendadas para cada control

const CONTROL_CHECKLISTS = {
  "A.5.1": {
    title: "Políticas de seguridad",
    tasks: [
      { id: "draft", text: "Redactar política de seguridad" },
      { id: "approve", text: "Obtener aprobación de la dirección" },
      { id: "communicate", text: "Comunicar a todo el personal" },
      { id: "acknowledge", text: "Recopilar reconocimiento de lectura" },
      { id: "review", text: "Programar revisión anual" },
    ],
  },
  "A.5.2": {
    title: "Roles y responsabilidades",
    tasks: [
      { id: "identify", text: "Identificar roles de seguridad" },
      { id: "matrix", text: "Crear matriz de responsabilidades" },
      { id: "designate", text: "Designar responsables específicos" },
      { id: "approve", text: "Aprobar por la dirección" },
      { id: "communicate", text: "Comunicar responsabilidades al equipo" },
    ],
  },
  "A.5.3": {
    title: "Separación de funciones",
    tasks: [
      { id: "identify", text: "Identificar funciones críticas" },
      { id: "conflicts", text: "Mapear conflictos potenciales" },
      { id: "rules", text: "Establecer reglas de separación" },
      { id: "verify", text: "Verificar implementación en sistemas" },
      { id: "monitor", text: "Monitorear cumplimiento" },
    ],
  },
  "A.5.4": {
    title: "Compromiso de la dirección",
    tasks: [
      { id: "assess", text: "Evaluar cumplimiento de controles" },
      { id: "prepare", text: "Preparar informe para dirección" },
      { id: "review", text: "Revisar con directiva" },
      { id: "feedback", text: "Recopilar feedback y decisiones" },
      { id: "schedule", text: "Programar próxima revisión" },
    ],
  },
  "A.5.5": {
    title: "Relación con autoridades",
    tasks: [
      { id: "identify", text: "Identificar autoridades relevantes" },
      { id: "contacts", text: "Registrar contactos de autoridades" },
      { id: "protocol", text: "Definir protocolo de reporte" },
      { id: "train", text: "Capacitar responsables de reporte" },
      { id: "test", text: "Realizar test de comunicación" },
    ],
  },
  "A.6.1": {
    title: "Verificación de candidatos",
    tasks: [
      { id: "requirements", text: "Definir requisitos de verificación" },
      { id: "process", text: "Establecer proceso de búsqueda" },
      { id: "verify", text: "Realizar verificación de antecedentes" },
      { id: "document", text: "Documentar resultados" },
      { id: "approve", text: "Obtener aprobación para contratación" },
    ],
  },
  "A.6.2": {
    title: "Condiciones laborales",
    tasks: [
      { id: "draft", text: "Incluir cláusulas de seguridad en contrato" },
      { id: "review", text: "Revisar con departamento legal" },
      { id: "communicate", text: "Explicar responsabilidades al empleado" },
      { id: "sign", text: "Obtener firma de aceptación" },
      { id: "file", text: "Archivar en expediente de personal" },
    ],
  },
  "A.6.3": {
    title: "Formación y concienciación",
    tasks: [
      { id: "plan", text: "Crear plan de capacitación anual" },
      { id: "conduct", text: "Dictar sesiones de formación" },
      { id: "assess", text: "Evaluar comprensión con ejercicios" },
      { id: "records", text: "Mantener registro de asistencia" },
      { id: "update", text: "Actualizar contenido según nuevas amenazas" },
    ],
  },
  "A.6.5": {
    title: "Cambios y salida del personal",
    tasks: [
      { id: "notify", text: "Recibir notificación de salida" },
      { id: "revoke", text: "Revocar accesos a sistemas" },
      { id: "return", text: "Recopilar activos (equipos, llaves, etc.)" },
      { id: "offboard", text: "Realizar proceso de offboarding" },
      { id: "verify", text: "Verificar desconexión completa" },
    ],
  },
  "A.5.9": {
    title: "Inventario de activos",
    tasks: [
      { id: "identify", text: "Identificar todos los activos" },
      { id: "classify", text: "Clasificar por tipo y criticidad" },
      { id: "owner", text: "Asignar propietario a cada activo" },
      { id: "document", text: "Documentar en inventario centralizado" },
      { id: "update", text: "Actualizar inventario cada 6 meses" },
    ],
  },
  "A.5.12": {
    title: "Clasificación de datos",
    tasks: [
      { id: "define", text: "Definir niveles de clasificación" },
      { id: "criteria", text: "Establecer criterios para cada nivel" },
      { id: "classify", text: "Clasificar datos existentes" },
      { id: "control", text: "Aplicar controles según clasificación" },
      { id: "review", text: "Revisar clasificación anualmente" },
    ],
  },
  "A.5.24": {
    title: "Preparación para incidentes",
    tasks: [
      { id: "plan", text: "Crear plan de respuesta a incidentes" },
      { id: "team", text: "Designar equipo de respuesta" },
      { id: "procedures", text: "Documentar procedimientos de respuesta" },
      { id: "train", text: "Entrenar equipo en procedimientos" },
      { id: "exercise", text: "Realizar ejercicio de simulación" },
    ],
  },
  "A.5.30": {
    title: "Continuidad de las TIC",
    tasks: [
      { id: "strategy", text: "Definir estrategia de continuidad" },
      { id: "recovery", text: "Establecer objetivos RTO/RPO" },
      { id: "backup", text: "Verificar procedimientos de backup" },
      { id: "test", text: "Realizar test de recuperación" },
      { id: "document", text: "Documentar resultados de pruebas" },
    ],
  },
};

// Almacenamiento de checklists completados
const CHECKLIST_STORAGE = "cooperativa-iso27001-checklists-v1";
let checklistsData = {};

try {
  const raw = JSON.parse(localStorage.getItem(CHECKLIST_STORAGE) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    checklistsData = raw;
  }
} catch (e) {
  console.warn("No se pudo cargar checklists guardados");
}

function getControlChecklist(controlCode) {
  return CONTROL_CHECKLISTS[controlCode];
}

function getChecklistProgress(controlCode) {
  if (!checklistsData[controlCode]) {
    return { total: 0, completed: 0, percentage: 0 };
  }

  const checklist = getControlChecklist(controlCode);
  if (!checklist) {
    return { total: 0, completed: 0, percentage: 0 };
  }

  const data = checklistsData[controlCode];
  const total = checklist.tasks.length;
  const completed = checklist.tasks.filter((task) => data[task.id]).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, percentage };
}

function toggleChecklistTask(controlCode, taskId) {
  if (!checklistsData[controlCode]) {
    checklistsData[controlCode] = {};
  }

  checklistsData[controlCode][taskId] = !checklistsData[controlCode][taskId];
  persistChecklists();
  renderChecklistUI(controlCode);
}

function persistChecklists() {
  try {
    localStorage.setItem(CHECKLIST_STORAGE, JSON.stringify(checklistsData));
  } catch (e) {
    console.error("No se pudo guardar checklists", e);
  }
}

function renderChecklistUI(controlCode) {
  const checklist = getControlChecklist(controlCode);
  const container = document.getElementById("checklistContainer");

  if (!checklist || !container) return;

  const data = checklistsData[controlCode] || {};
  const progress = getChecklistProgress(controlCode);

  // Verificar si todos están marcados
  const allCompleted = checklist.tasks.every((task) => data[task.id]);

  // Header del checklist
  let html = `
    <div class="checklist-section">
      <div class="checklist-header">
        <div class="checklist-title-group">
          <h3>Plan de Implementación</h3>
          <label class="checklist-toggle-all ${allCompleted ? "all-completed" : ""}">
            <input type="checkbox" class="checklist-toggle-all-checkbox" id="toggleAllCheckbox" ${allCompleted ? "checked" : ""} />
            <span class="checklist-toggle-all-text">Marcar todo</span>
          </label>
        </div>
        <div class="checklist-progress">
          <div class="progress-bar-small" style="width: ${progress.percentage}%"></div>
          <span class="progress-text">${progress.completed}/${progress.total}</span>
        </div>
      </div>
      <div class="checklist-tasks">
  `;

  // Tasks
  checklist.tasks.forEach((task) => {
    const isChecked = data[task.id] || false;
    html += `
      <label class="checklist-task ${isChecked ? "completed" : ""}">
        <input 
          type="checkbox" 
          ${isChecked ? "checked" : ""} 
          onchange="toggleChecklistTask('${controlCode}', '${task.id}')"
          class="task-checkbox"
        />
        <span class="task-text">${task.text}</span>
        <span class="task-icon">${isChecked ? "✓" : ""}</span>
      </label>
    `;
  });

  html += `
      </div>
    </div>
  `;

  container.innerHTML = html;
  
  // Event listener para "Marcar todo"
  const toggleAllCheckbox = document.getElementById("toggleAllCheckbox");
  if (toggleAllCheckbox) {
    toggleAllCheckbox.addEventListener("change", (e) => {
      toggleAllTasks(controlCode, e.target.checked);
    });
  }
}

function toggleAllTasks(controlCode, markAll, silent = false) {
  const checklist = getControlChecklist(controlCode);
  if (!checklist) return;
  
  if (!checklistsData[controlCode]) {
    checklistsData[controlCode] = {};
  }
  
  // Marcar o desmarcar todas las tareas
  checklist.tasks.forEach((task) => {
    checklistsData[controlCode][task.id] = markAll;
  });
  
  persistChecklists();
  renderChecklistUI(controlCode);
  
  if (!silent) {
    if (markAll) {
      showSuccess("✓ Todas las tareas marcadas como completadas", 2000);
    } else {
      showInfo("Todas las tareas desmarcadas", 1500);
    }
  }
}

function renderChecklistBar(controlCode) {
  const progress = getChecklistProgress(controlCode);
  if (progress.total === 0) return "";

  return `
    <div class="checklist-mini">
      <div class="mini-progress-bar" style="width: ${progress.percentage}%"></div>
      <span class="mini-progress-text" title="${progress.completed}/${progress.total} tareas completadas">
        ${progress.percentage}%
      </span>
    </div>
  `;
}

// Función para limpiar checklists de un control al cerrar
function resetChecklistContainer() {
  const container = document.getElementById("checklistContainer");
  if (container) {
    container.innerHTML = "";
  }
}
