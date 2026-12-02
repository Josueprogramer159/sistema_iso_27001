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
    organizacionales: "Elena Torres - Coordinación de seguridad",
    personas: "Lucía Vega - Talento humano",
    fisicos: "Andrés Ríos - Administración de agencia",
    tecnologicos: "Daniel Mora - Infraestructura y sistemas",
  };
  const scopes = {
    organizacionales:
      "Agencia central: procesos de ahorro, crédito y atención a socios.",
    personas:
      "Personal de cajas, crédito, sistemas y proveedores con acceso a información.",
    fisicos: "Agencia central, archivo de expedientes y sala de servidores.",
    tecnologicos:
      "Sistema financiero, portal de socios, red interna y equipos de cajas.",
  };
  const risk = {
    organizacionales:
      "La falta de reglas, responsables o seguimiento puede provocar una aplicación inconsistente de las medidas de seguridad.",
    personas:
      "La falta de formación o de responsabilidades claras puede facilitar errores o exposición de datos de socios.",
    fisicos:
      "Accesos no autorizados o daños en instalaciones y equipos pueden exponer información o interrumpir la atención.",
    tecnologicos:
      "Configuraciones inadecuadas y falta de revisión pueden permitir accesos indebidos o interrupciones del servicio.",
  };
  const ref = control.code.replaceAll(".", "-");
  const v = {
    revision: "1",
    cooperative: "Cooperativa Horizonte - EJEMPLO FICTICIO",
    owner: roles[theme.id],
    applicability: "Aplica",
    status: "En proceso",
    date: "2026-11-21",
    reviewer: "María Castillo - Evaluadora (personaje ficticio)",
    scope: scopes[theme.id],
    justification: `En este caso didáctico se considera aplicable ${control.code} (${control.title}) por su relación con los procesos y activos descritos. La cooperativa real debe justificar su propia decisión con una evaluación de riesgos.`,
    risk: risk[theme.id],
    implementation: `Medida prevista para este caso: ${control.example} Se asigna un responsable, se comunica el procedimiento al equipo y se registra su ejecución.`,
    evidence: `Evidencia simulada: ${control.evidence} Referencia de exposición: DEMO-${ref}-01. Los documentos de esta referencia son ficticios y no se adjuntan.`,
    findings:
      "En la revisión simulada se observó una aplicación inicial de la medida. Falta completar la evidencia de seguimiento; por eso el estado permanece «En proceso».",
    improvement: `Completar la evidencia indicada para ${control.code}, revisar una muestra del proceso y registrar el resultado y las correcciones necesarias.`,
    actionOwner: roles[theme.id],
    deadline: "2026-11-28",
    verification:
      "Método propuesto: revisar el registro de ejecución y contrastarlo con una muestra del proceso. Resultado simulado: verificación pendiente; no se afirma cumplimiento real.",
  };
  if (control.code === "A.5.1")
    Object.assign(v, {
      risk: "El personal utiliza versiones distintas de las reglas para compartir expedientes de crédito. Causa simulada: política desactualizada y ausencia de una comunicación centralizada.",
      implementation:
        "Se redactó la política POL-SI-01, versión 1.0, que define reglas para proteger expedientes, usar el correo y reportar incidentes. Se designó a la coordinación de seguridad para mantenerla y se programó su aprobación y difusión.",
      evidence:
        "Documentos ficticios: borrador POL-SI-01 v1.0; acta de revisión DEMO-01; listado de personal convocado a la difusión. No constituyen evidencia de una organización real.",
      findings:
        "Caso simulado: la política está redactada y revisada, pero falta la aprobación final y el registro de comunicación a los empleados.",
      improvement:
        "Obtener la aprobación de la dirección, publicar la versión vigente y registrar la comunicación al personal de la agencia.",
      verification:
        "Método propuesto: comprobar firma de aprobación, control de versión y registros de comunicación. Resultado simulado: pendiente de completar.",
    });
  if (control.code === "A.8.13")
    Object.assign(v, {
      risk: "La pérdida del servidor financiero podría impedir consultar saldos y operaciones. Causa simulada: copias sin prueba documentada de restauración.",
      implementation:
        "Caso ficticio: se programó una copia diaria cifrada de la base financiera y una copia separada de recuperación. Se asignó a sistemas la revisión diaria de las tareas y una prueba mensual de restauración en un entorno aislado.",
      evidence:
        "Referencias ficticias: bitácora DEMO-BACKUP-01, configuración DEMO-BACKUP-02 y plan de restauración DEMO-REST-01. No se adjuntan registros reales.",
      findings:
        "Simulación: las tareas de copia terminaron, pero todavía no se dispone de un acta de restauración validada. El éxito de una copia no demuestra por sí solo que sea recuperable.",
      improvement:
        "Ejecutar una restauración aislada, verificar integridad de los datos recuperados y comparar el tiempo medido con el objetivo definido por la cooperativa.",
      verification:
        "Prueba propuesta: restaurar una copia de ensayo y validar consultas y registros. Resultado simulado: pendiente; no se inventa un tiempo de recuperación.",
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
  document.getElementById("demoNotice").hidden = false;
  document.getElementById("loadDemo").textContent = "Volver a mis datos";
  controlForm.querySelector('button[type="submit"]').disabled = false;
  setText(
    "saveStatus",
    "Ejemplo ficticio cargado · Puedes guardar, editar o exportarlo en PDF",
  );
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
      setText(
        "saveStatus",
        "Ejemplo guardado como referencia · " + new Date().toLocaleTimeString("es"),
      );
      renderControls();
      return true;
    } catch (e) {
      storageOk = false;
      setText(
        "saveStatus",
        "No se pudo guardar. Exporta la ficha para conservarla.",
      );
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
