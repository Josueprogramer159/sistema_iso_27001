// demo.js | Cooperativa Segura - Grupo 1
let demoSnapshot = null,
  demoOriginalDirty = false,
  demoActive = false;
const demoFlag = document.createElement("input");
demoFlag.type = "hidden";
demoFlag.name = "demo";
demoFlag.value = "no";
controlForm.append(demoFlag);
function demoValues(control, theme) {
  const roles = {
    organizacionales: "Elena Torres - Coordinación de Seguridad de Información",
    personas: "Lucía Vega - Gestor de Talento y Cumplimiento",
    fisicos: "Andrés Ríos - Administración de Infraestructura",
    tecnologicos: "Daniel Mora - Jefe de Sistemas e Infraestructura TI",
  };
  const scopes = {
    organizacionales:
      "Procesos clave de la empresa: gestión financiera, operaciones, atención al cliente y recursos humanos.",
    personas:
      "Todo el personal, contratistas, proveedores y terceros con acceso a información clasificada.",
    fisicos: "Instalaciones principales, centros de datos, áreas de procesamiento y almacenamiento de información.",
    tecnologicos:
      "Sistemas corporativos, infraestructura de red, equipos de trabajo, aplicaciones empresariales y bases de datos.",
  };
  const risk = {
    organizacionales:
      "La falta de reglas, responsables o seguimiento puede provocar una implementación inconsistente de las medidas de seguridad.",
    personas:
      "La falta de formación o de responsabilidades claras puede facilitar errores, exposición de datos sensibles o incidentes de seguridad.",
    fisicos:
      "Accesos no autorizados, daños en instalaciones o equipos pueden exponer información o interrumpir operaciones críticas.",
    tecnologicos:
      "Configuraciones inadecuadas, falta de actualización y revisión pueden permitir accesos no autorizados o interrupciones del servicio.",
  };
  const ref = control.code.replaceAll(".", "-");
  const v = {
    revision: "1",
    cooperative: "Mi Empresa",
    owner: roles[theme.id],
    applicability: "Aplica",
    status: "En proceso",
    date: "2024-12-01",
    reviewer: "Equipo de Auditoría Interna",
    scope: scopes[theme.id],
    justification: `El control ${control.code} (${control.title}) es aplicable a nuestra empresa considerando los procesos, activos y riesgos identificados en el análisis de contexto. Esta decisión debe validarse periódicamente.`,
    risk: risk[theme.id],
    implementation: `Se implementó: ${control.example} Se asignó un responsable, se comunicó al equipo y se inició el registro de ejecución.`,
    evidence: `Referencia: DOC-${ref}-01. Incluye procedimientos, registros de implementación, comunicaciones al equipo y resultados de pruebas iniciales.`,
    findings:
      "Se observó un avance inicial en la implementación. Falta completar la documentación de evidencias de seguimiento, por eso el estado permanece en proceso.",
    improvement: `Completar la recopilación de evidencias para ${control.code}, realizar una revisión de conformidad y documentar los resultados.`,
    actionOwner: roles[theme.id],
    deadline: "2024-12-15",
    verification:
      "Se revisarán los registros de implementación, se contrastará con una muestra de procesos reales y se documentarán los hallazgos.",
  };
  if (control.code === "A.5.1")
    Object.assign(v, {
      risk: "El personal utiliza interpretaciones diferentes de las políticas de seguridad. Se identificó: documentación desactualizada y falta de comunicación centralizada.",
      implementation:
        "Se elaboró la política POL-SI-001 v1.0 que establece reglas para proteger información, uso de comunicaciones y procedimiento de reportes de incidentes. Se asignó responsable de mantenimiento.",
      evidence:
        "Documentos: borrador de política POL-SI-001 v1.0, registro de revisión interna, listado de personal notificado. Ubicación: servidor compartido /Políticas/SI/",
      findings:
        "La política está redactada y revisada internamente, pero falta aprobación formal de dirección y registro de comunicación formal al personal.",
      improvement:
        "Obtener aprobación de dirección, publicar la versión vigente en el sitio compartido y registrar la comunicación formal a todo el personal.",
      verification:
        "Validar: firma de aprobación, control de versión actualizado y registros de capacitación o comunicación del personal.",
    });
  if (control.code === "A.8.13")
    Object.assign(v, {
      risk: "La pérdida de datos críticos podría impedir la continuidad operativa. Se identificó: copias sin prueba documentada de recuperación.",
      implementation:
        "Se configuró respaldo diario automatizado de bases de datos críticas, almacenado en ubicación separada. Se asignó al equipo de sistemas realizar pruebas mensuales de restauración en ambiente aislado.",
      evidence:
        "Registros de configuración de respaldo, bitácora de ejecución automática, actas de pruebas de restauración, plan de recuperación ante desastres.",
        findings:
        "Los respaldos se ejecutan regularmente. Pendiente: documentar una restauración completa validada y medir el tiempo real de recuperación.",
      improvement:
        "Ejecutar una restauración de prueba en ambiente no productivo, validar integridad de datos y documentar el tiempo de recuperación logrado.",
      verification:
        "Revisar acta de restauración, comparar datos recuperados con originales y validar que el tiempo cumple con el RTO (Objetivo de Tiempo de Recuperación).",
    });
  return v;
}
function fillFields(values) {
  for (const [key] of FIELDS) {
    const field = controlForm.elements.namedItem(key);
    if (field) field.value = values[key] || "";
  }
}
function restoreDemo() {
  if (!demoActive) return;
  fillFields(demoSnapshot);
  dirty = demoOriginalDirty;
  demoActive = false;
  demoFlag.value = "no";
  demoSnapshot = null;
  document.getElementById("demoNotice").hidden = true;
  document.getElementById("loadDemo").textContent = "Cargar ejemplo completo";
  controlForm.querySelector('button[type="submit"]').disabled = false;
  setText(
    "saveStatus",
    dirty
      ? "Tus datos recuperados · Cambios pendientes"
      : "Tus datos recuperados",
  );
}
function loadDemo() {
  if (demoActive) {
    restoreDemo();
    return;
  }
  const values = readForm();
  const hasContent = FIELDS.some(
    ([key, , type, choices]) =>
      String(values[key] || "").trim() &&
      (type !== "select" || values[key] !== choices[0]),
  );
  if (
    hasContent &&
    !window.confirm(
      "¿Mostrar el ejemplo ficticio? Tus datos se conservarán temporalmente y podrás recuperarlos con «Volver a mis datos».",
    )
  )
    return;
  demoSnapshot = values;
  demoOriginalDirty = dirty;
  demoActive = true;
  demoFlag.value = "yes";
  fillFields(demoValues(currentControl, currentTheme));
  dirty = false;
  document.getElementById("demoNotice").hidden = true;
  document.getElementById("loadDemo").textContent = "Volver a mis datos";
  controlForm.querySelector('button[type="submit"]').disabled = false;
  setText(
    "saveStatus",
    "Ejemplo cargado · Puedes guardar, editar o exportarlo",
  );
  showInfo("Ejemplo ficticio cargado", 2500);
  guideSay(
    "Este es un ejemplo para exposición. Observa la relación entre riesgo, medida, evidencia y verificación. Los documentos y resultados son simulados.",
  );
}
const beforeDemoOpen = openControl;
openControl = function (code) {
  restoreDemo();
  beforeDemoOpen(code);
};
const beforeDemoPersist = persist;
persist = function () {
  if (demoActive) {
    // Guardar el ejemplo como si fuera datos reales
    const record = { ...readForm(), savedAt: new Date().toISOString(), isExample: true };
    const next = { ...records, [currentControl.code]: record };
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
      records = next;
      storageOk = true;
      showSuccess("✓ Ejemplo guardado como referencia", 3000);
      renderControls();
      return true;
    } catch (e) {
      storageOk = false;
      showError("⚠ No se pudo guardar. Exporta la ficha para conservarla.", 4000);
      return false;
    }
  }
  return beforeDemoPersist();
};
const beforeDemoClose = closeControl;
closeControl = function () {
  restoreDemo();
  beforeDemoClose();
};
document.getElementById("closeForm").onclick = closeControl;
document.getElementById("loadDemo").onclick = loadDemo;
controlForm.addEventListener("input", () => {
  if (demoActive) {
    dirty = true;
    setText(
      "saveStatus",
      "Ejemplo ficticio editado · Listo para guardar o exportar en PDF",
    );
  }
});
