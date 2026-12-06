// cronograma.js | Cronograma de Implementación ISO 27001:2022

const CRONOGRAMA_STORAGE = "cooperativa-iso27001-cronograma-v1";

// Fases estándar de implementación ISO 27001
const FASES_DEFAULT = [
  {
    id: "f1",
    fase: "Fase 1",
    nombre: "Diagnóstico y contexto",
    descripcion: "Análisis del contexto organizacional, partes interesadas y alcance del SGSI.",
    pillar: "organizacionales",
    color: "#0096d6",
    controles: ["A.5.1","A.5.2","A.5.3","A.5.4"],
    semanaInicio: 1,
    duracion: 2,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f2",
    fase: "Fase 2",
    nombre: "Análisis de riesgos",
    descripcion: "Identificación, evaluación y tratamiento de riesgos de seguridad.",
    pillar: "organizacionales",
    color: "#8b5cf6",
    controles: ["A.5.7","A.5.8","A.5.9"],
    semanaInicio: 3,
    duracion: 3,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f3",
    fase: "Fase 3",
    nombre: "Políticas y procedimientos",
    descripcion: "Redacción, aprobación y difusión de políticas de seguridad.",
    pillar: "organizacionales",
    color: "#10b981",
    controles: ["A.5.1","A.5.10","A.5.11","A.5.12"],
    semanaInicio: 4,
    duracion: 3,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f4",
    fase: "Fase 4",
    nombre: "Controles de personas",
    descripcion: "Capacitación, concienciación y gestión del personal.",
    pillar: "personas",
    color: "#f59e0b",
    controles: ["A.6.1","A.6.2","A.6.3","A.6.4","A.6.5"],
    semanaInicio: 5,
    duracion: 2,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f5",
    fase: "Fase 5",
    nombre: "Controles físicos",
    descripcion: "Seguridad de instalaciones, equipos y áreas físicas.",
    pillar: "fisicos",
    color: "#ef4444",
    controles: ["A.7.1","A.7.2","A.7.3","A.7.4"],
    semanaInicio: 6,
    duracion: 2,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f6",
    fase: "Fase 6",
    nombre: "Controles tecnológicos",
    descripcion: "Implementación de controles técnicos, accesos y cifrado.",
    pillar: "tecnologicos",
    color: "#06b6d4",
    controles: ["A.8.1","A.8.2","A.8.3","A.8.5","A.8.7"],
    semanaInicio: 7,
    duracion: 4,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f7",
    fase: "Fase 7",
    nombre: "Auditoría interna",
    descripcion: "Revisión de conformidad, hallazgos y acciones correctivas.",
    pillar: "organizacionales",
    color: "#ec4899",
    controles: ["A.5.35","A.5.36"],
    semanaInicio: 11,
    duracion: 2,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f8",
    fase: "Fase 8",
    nombre: "Revisión por la dirección",
    descripcion: "Presentación de resultados y aprobación de mejoras.",
    pillar: "organizacionales",
    color: "#84cc16",
    controles: ["A.5.4","A.5.36"],
    semanaInicio: 13,
    duracion: 1,
    responsable: "",
    estado: "pendiente",
  },
  {
    id: "f9",
    fase: "Fase 9",
    nombre: "Certificación",
    descripcion: "Auditoría externa y obtención de certificado ISO 27001.",
    pillar: "organizacionales",
    color: "#f97316",
    controles: [],
    semanaInicio: 14,
    duracion: 2,
    responsable: "",
    estado: "pendiente",
  },
];

const TOTAL_SEMANAS = 16;

let cronogramaData = [];
let fechaInicio = null;
let editingFase = null;

// ── Persistencia ──────────────────────────────────────────
function cargarCronograma() {
  try {
    const raw = JSON.parse(localStorage.getItem(CRONOGRAMA_STORAGE) || "null");
    if (raw && raw.fases && Array.isArray(raw.fases)) {
      cronogramaData = raw.fases;
      fechaInicio = raw.fechaInicio ? new Date(raw.fechaInicio) : null;
    } else {
      cronogramaData = JSON.parse(JSON.stringify(FASES_DEFAULT));
      fechaInicio = null;
    }
  } catch {
    cronogramaData = JSON.parse(JSON.stringify(FASES_DEFAULT));
    fechaInicio = null;
  }
}

function guardarCronograma() {
  try {
    localStorage.setItem(CRONOGRAMA_STORAGE, JSON.stringify({
      fases: cronogramaData,
      fechaInicio: fechaInicio ? fechaInicio.toISOString() : null,
    }));
  } catch (e) {
    console.error("No se pudo guardar cronograma", e);
  }
}

// ── Helpers ───────────────────────────────────────────────
function semanaAFecha(semana) {
  if (!fechaInicio) return `Sem. ${semana}`;
  const d = new Date(fechaInicio);
  d.setDate(d.getDate() + (semana - 1) * 7);
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

function estadoLabel(estado) {
  return { pendiente: "Pendiente", "en-progreso": "En progreso", completada: "Completada", bloqueada: "Bloqueada" }[estado] || "Pendiente";
}

function estadoColor(estado) {
  return { pendiente: "#8b949e", "en-progreso": "#d29922", completada: "#3fb950", bloqueada: "#f85149" }[estado] || "#8b949e";
}

function progresoFase(fase) {
  if (!fase.controles || fase.controles.length === 0) {
    // Sin controles asociados: usar estado manual
    return fase.estado === "completada" ? 100 : fase.estado === "en-progreso" ? 50 : 0;
  }
  if (typeof recordComplete !== "function") return 0;
  const done = fase.controles.filter(c => recordComplete(c)).length;
  return Math.round((done / fase.controles.length) * 100);
}

function calcularEstadoAuto(fase) {
  const pct = progresoFase(fase);
  if (pct === 100) return "completada";
  if (pct > 0)     return "en-progreso";
  return fase.estado === "bloqueada" ? "bloqueada" : "pendiente";
}

// ── Render principal ──────────────────────────────────────
function renderCronograma() {
  const contenedor = document.getElementById("cronogramaContenedor");
  if (!contenedor) return;

  // Sincronizar estados automáticamente con controles completados
  cronogramaData.forEach(f => {
    if (f.controles && f.controles.length > 0) {
      f.estado = calcularEstadoAuto(f);
    }
  });

  const totalFases     = cronogramaData.length;
  const completadas    = cronogramaData.filter(f => f.estado === "completada").length;
  const enProgreso     = cronogramaData.filter(f => f.estado === "en-progreso").length;
  const pctGeneral     = totalFases ? Math.round((completadas / totalFases) * 100) : 0;
  const semanaActual   = fechaInicio ? calcularSemanaActual() : null;

  contenedor.innerHTML = `
    <div class="crono-wrap">

      <!-- HEADER -->
      <div class="crono-header">
        <div class="crono-header-left">
          <h2>Cronograma de Implementación</h2>
          <p>ISO/IEC 27001:2022 · Plan de trabajo por fases</p>
        </div>
        <div class="crono-header-right">
          <label class="crono-fecha-label">
            <span>Fecha de inicio</span>
            <input type="date" id="cronFechaInicio" value="${fechaInicio ? fechaInicio.toISOString().split('T')[0] : ''}" />
          </label>
          <button class="crono-btn-add" id="cronBtnAdd">+ Nueva fase</button>
        </div>
      </div>

      <!-- KPIs -->
      <div class="crono-kpis">
        <div class="crono-kpi">
          <span class="crono-kpi-val">${totalFases}</span>
          <span class="crono-kpi-label">Fases totales</span>
        </div>
        <div class="crono-kpi crono-kpi-good">
          <span class="crono-kpi-val">${completadas}</span>
          <span class="crono-kpi-label">Completadas</span>
        </div>
        <div class="crono-kpi crono-kpi-warn">
          <span class="crono-kpi-val">${enProgreso}</span>
          <span class="crono-kpi-label">En progreso</span>
        </div>
        <div class="crono-kpi">
          <span class="crono-kpi-val">${pctGeneral}%</span>
          <span class="crono-kpi-label">Avance general</span>
        </div>
      </div>

      <!-- BARRA GENERAL -->
      <div class="crono-progress-wrap">
        <div class="crono-progress-track">
          <div class="crono-progress-fill" style="width:${pctGeneral}%"></div>
        </div>
        <span class="crono-progress-pct">${pctGeneral}%</span>
      </div>

      <!-- GANTT -->
      <div class="crono-gantt-scroll">
        <div class="crono-gantt" style="--total-semanas:${TOTAL_SEMANAS}">

          <!-- Cabecera de semanas -->
          <div class="crono-gantt-head">
            <div class="crono-gantt-head-label">Fase</div>
            <div class="crono-gantt-head-grid">
              ${Array.from({ length: TOTAL_SEMANAS }, (_, i) => `
                <div class="crono-semana-label ${semanaActual === i + 1 ? 'semana-actual' : ''}">
                  <span>S${i + 1}</span>
                  ${fechaInicio ? `<small>${semanaAFecha(i + 1)}</small>` : ''}
                </div>
              `).join('')}
              ${semanaActual ? `<div class="crono-hoy-line" style="left:calc(${(semanaActual - 1) / TOTAL_SEMANAS * 100}% + ${1 / TOTAL_SEMANAS * 50}%)"></div>` : ''}
            </div>
          </div>

          <!-- Filas de fases -->
          ${cronogramaData.map(fase => renderFilaGantt(fase, semanaActual)).join('')}

        </div>
      </div>

      <!-- TABLA DETALLE -->
      <div class="crono-tabla-wrap">
        <h3 class="crono-tabla-title">Detalle de fases</h3>
        <div class="crono-tabla">
          <div class="crono-tabla-head">
            <span>Fase</span>
            <span>Responsable</span>
            <span>Inicio</span>
            <span>Duración</span>
            <span>Avance</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>
          ${cronogramaData.map(fase => renderFilaTabla(fase)).join('')}
        </div>
      </div>

    </div>
  `;

  // Event listeners
  document.getElementById("cronFechaInicio")?.addEventListener("change", e => {
    fechaInicio = e.target.value ? new Date(e.target.value + "T12:00:00") : null;
    guardarCronograma();
    renderCronograma();
  });

  document.getElementById("cronBtnAdd")?.addEventListener("click", () => abrirModalFase(null));

  document.querySelectorAll(".crono-fila-gantt").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.dataset.id;
      const fase = cronogramaData.find(f => f.id === id);
      if (fase) mostrarDetalleFase(fase);
    });
  });

  document.querySelectorAll(".crono-btn-edit").forEach(el => {
    el.addEventListener("click", e => {
      e.stopPropagation();
      const id = el.dataset.id;
      abrirModalFase(cronogramaData.find(f => f.id === id));
    });
  });

  document.querySelectorAll(".crono-btn-delete").forEach(el => {
    el.addEventListener("click", e => {
      e.stopPropagation();
      const id = el.dataset.id;
      if (confirm("¿Eliminar esta fase?")) {
        cronogramaData = cronogramaData.filter(f => f.id !== id);
        guardarCronograma();
        renderCronograma();
      }
    });
  });

  document.querySelectorAll(".crono-estado-select").forEach(sel => {
    sel.addEventListener("change", e => {
      const id = e.target.dataset.id;
      const fase = cronogramaData.find(f => f.id === id);
      if (fase) {
        fase.estado = e.target.value;
        guardarCronograma();
        renderCronograma();
      }
    });
  });
}

function renderFilaGantt(fase, semanaActual) {
  const pct    = progresoFase(fase);
  const inicio = fase.semanaInicio - 1;
  const fin    = inicio + fase.duracion;
  const left   = (inicio / TOTAL_SEMANAS * 100).toFixed(2);
  const width  = (fase.duracion / TOTAL_SEMANAS * 100).toFixed(2);

  // ¿La barra toca la semana actual?
  const activa = semanaActual && semanaActual >= fase.semanaInicio && semanaActual < fin + 1;

  return `
    <div class="crono-fila-gantt ${activa ? 'fila-activa' : ''}" data-id="${fase.id}" title="Click para ver detalle">
      <div class="crono-fila-label">
        <span class="crono-fase-dot" style="background:${fase.color}"></span>
        <span class="crono-fase-nombre">${fase.fase}</span>
        <span class="crono-fase-pct-small">${pct}%</span>
      </div>
      <div class="crono-fila-grid">
        ${Array.from({ length: TOTAL_SEMANAS }, (_, i) => `
          <div class="crono-celda ${semanaActual === i + 1 ? 'celda-hoy' : ''}"></div>
        `).join('')}
        <div class="crono-barra" style="left:${left}%;width:${width}%;background:${fase.color}">
          <div class="crono-barra-fill" style="width:${pct}%"></div>
          <span class="crono-barra-label">${fase.nombre}</span>
        </div>
      </div>
    </div>
  `;
}

function renderFilaTabla(fase) {
  const pct = progresoFase(fase);
  return `
    <div class="crono-tabla-row">
      <div class="crono-tabla-fase">
        <span class="crono-fase-dot" style="background:${fase.color}"></span>
        <div>
          <strong>${fase.fase}</strong>
          <small>${fase.nombre}</small>
        </div>
      </div>
      <div class="crono-tabla-cell">${fase.responsable || '<span style="color:var(--muted)">—</span>'}</div>
      <div class="crono-tabla-cell">${semanaAFecha(fase.semanaInicio)}</div>
      <div class="crono-tabla-cell">${fase.duracion} sem.</div>
      <div class="crono-tabla-cell">
        <div class="crono-mini-bar">
          <div class="crono-mini-fill" style="width:${pct}%;background:${fase.color}"></div>
        </div>
        <span class="crono-mini-pct">${pct}%</span>
      </div>
      <div class="crono-tabla-cell">
        <select class="crono-estado-select" data-id="${fase.id}">
          <option value="pendiente"   ${fase.estado === 'pendiente'    ? 'selected' : ''}>Pendiente</option>
          <option value="en-progreso" ${fase.estado === 'en-progreso'  ? 'selected' : ''}>En progreso</option>
          <option value="completada"  ${fase.estado === 'completada'   ? 'selected' : ''}>Completada</option>
          <option value="bloqueada"   ${fase.estado === 'bloqueada'    ? 'selected' : ''}>Bloqueada</option>
        </select>
      </div>
      <div class="crono-tabla-cell crono-tabla-actions">
        <button class="crono-btn-edit" data-id="${fase.id}" title="Editar">✎</button>
        <button class="crono-btn-delete" data-id="${fase.id}" title="Eliminar">🗑</button>
      </div>
    </div>
  `;
}

// ── Semana actual ─────────────────────────────────────────
function calcularSemanaActual() {
  if (!fechaInicio) return null;
  const hoy   = new Date();
  const diff  = Math.floor((hoy - fechaInicio) / (7 * 24 * 60 * 60 * 1000));
  const semana = diff + 1;
  return semana >= 1 && semana <= TOTAL_SEMANAS ? semana : null;
}

// ── Modal detalle de fase ─────────────────────────────────
function mostrarDetalleFase(fase) {
  const overlay = document.createElement("div");
  overlay.className = "crono-modal-overlay";
  const pct = progresoFase(fase);

  const controlesHtml = fase.controles && fase.controles.length > 0
    ? fase.controles.map(c => {
        const ok = typeof recordComplete === "function" && recordComplete(c);
        return `<span class="crono-control-chip ${ok ? 'chip-ok' : 'chip-pending'}">${c} ${ok ? '✓' : ''}</span>`;
      }).join('')
    : '<span style="color:var(--muted);font-size:12px">Sin controles vinculados</span>';

  overlay.innerHTML = `
    <div class="crono-modal">
      <div class="crono-modal-header" style="border-left:4px solid ${fase.color}">
        <div>
          <div class="smallcaps" style="color:${fase.color}">${fase.fase}</div>
          <h3>${fase.nombre}</h3>
          <p>${fase.descripcion}</p>
        </div>
        <button class="crono-modal-close">×</button>
      </div>
      <div class="crono-modal-body">
        <div class="crono-modal-stats">
          <div class="crono-modal-stat">
            <strong>${semanaAFecha(fase.semanaInicio)}</strong>
            <span>Inicio</span>
          </div>
          <div class="crono-modal-stat">
            <strong>${fase.duracion} sem.</strong>
            <span>Duración</span>
          </div>
          <div class="crono-modal-stat">
            <strong>${fase.responsable || '—'}</strong>
            <span>Responsable</span>
          </div>
          <div class="crono-modal-stat">
            <strong style="color:${estadoColor(fase.estado)}">${estadoLabel(fase.estado)}</strong>
            <span>Estado</span>
          </div>
        </div>
        <div class="crono-modal-progress">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="font-size:13px;font-weight:600">Avance</span>
            <span style="font-size:13px;font-weight:700;color:${fase.color}">${pct}%</span>
          </div>
          <div class="crono-progress-track">
            <div class="crono-progress-fill" style="width:${pct}%;background:${fase.color}"></div>
          </div>
        </div>
        <div class="crono-modal-controles">
          <h4>Controles asociados</h4>
          <div class="crono-controles-grid">${controlesHtml}</div>
        </div>
      </div>
      <div class="crono-modal-footer">
        <button class="crono-modal-btn-edit">✎ Editar fase</button>
        <button class="crono-modal-btn-close primary">Cerrar</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".crono-modal-close").onclick   = () => overlay.remove();
  overlay.querySelector(".crono-modal-btn-close").onclick = () => overlay.remove();
  overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });
  overlay.querySelector(".crono-modal-btn-edit").onclick = () => {
    overlay.remove();
    abrirModalFase(fase);
  };
}

// ── Modal editar / crear fase ─────────────────────────────
function abrirModalFase(fase) {
  const esNueva = !fase;
  if (esNueva) {
    const maxSem = cronogramaData.reduce((m, f) => Math.max(m, f.semanaInicio + f.duracion), 1);
    fase = {
      id: "f" + Date.now(),
      fase: `Fase ${cronogramaData.length + 1}`,
      nombre: "",
      descripcion: "",
      pillar: "organizacionales",
      color: "#0096d6",
      controles: [],
      semanaInicio: Math.min(maxSem, TOTAL_SEMANAS),
      duracion: 1,
      responsable: "",
      estado: "pendiente",
    };
  }

  const overlay = document.createElement("div");
  overlay.className = "crono-modal-overlay";
  overlay.innerHTML = `
    <div class="crono-modal crono-modal-form">
      <div class="crono-modal-header">
        <h3>${esNueva ? 'Nueva fase' : 'Editar fase'}</h3>
        <button class="crono-modal-close">×</button>
      </div>
      <div class="crono-modal-body">
        <div class="crono-form-grid">
          <label class="crono-field">
            <span>Etiqueta (Fase N)</span>
            <input id="cf-fase" type="text" value="${fase.fase}" placeholder="Fase 1" />
          </label>
          <label class="crono-field">
            <span>Nombre</span>
            <input id="cf-nombre" type="text" value="${fase.nombre}" placeholder="Diagnóstico y contexto" />
          </label>
          <label class="crono-field crono-field-wide">
            <span>Descripción</span>
            <textarea id="cf-desc" rows="2">${fase.descripcion}</textarea>
          </label>
          <label class="crono-field">
            <span>Responsable</span>
            <input id="cf-responsable" type="text" value="${fase.responsable}" placeholder="Nombre del responsable" />
          </label>
          <label class="crono-field">
            <span>Color</span>
            <input id="cf-color" type="color" value="${fase.color}" />
          </label>
          <label class="crono-field">
            <span>Semana de inicio</span>
            <input id="cf-inicio" type="number" min="1" max="${TOTAL_SEMANAS}" value="${fase.semanaInicio}" />
          </label>
          <label class="crono-field">
            <span>Duración (semanas)</span>
            <input id="cf-duracion" type="number" min="1" max="${TOTAL_SEMANAS}" value="${fase.duracion}" />
          </label>
          <label class="crono-field">
            <span>Estado</span>
            <select id="cf-estado">
              <option value="pendiente"   ${fase.estado === 'pendiente'   ? 'selected' : ''}>Pendiente</option>
              <option value="en-progreso" ${fase.estado === 'en-progreso' ? 'selected' : ''}>En progreso</option>
              <option value="completada"  ${fase.estado === 'completada'  ? 'selected' : ''}>Completada</option>
              <option value="bloqueada"   ${fase.estado === 'bloqueada'   ? 'selected' : ''}>Bloqueada</option>
            </select>
          </label>
          <label class="crono-field crono-field-wide">
            <span>Controles asociados (separados por coma, ej: A.5.1, A.5.2)</span>
            <input id="cf-controles" type="text" value="${fase.controles.join(', ')}" placeholder="A.5.1, A.5.2, A.6.1" />
          </label>
        </div>
      </div>
      <div class="crono-modal-footer">
        <button class="crono-modal-cancel">Cancelar</button>
        <button class="crono-modal-save primary">Guardar fase</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".crono-modal-close").onclick  = () => overlay.remove();
  overlay.querySelector(".crono-modal-cancel").onclick = () => overlay.remove();
  overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector(".crono-modal-save").onclick = () => {
    const nombre = overlay.querySelector("#cf-nombre").value.trim();
    if (!nombre) { alert("El nombre de la fase es obligatorio."); return; }

    const rawControles = overlay.querySelector("#cf-controles").value;
    const controles = rawControles
      .split(",")
      .map(c => c.trim().toUpperCase())
      .filter(c => c.match(/^A\.\d+(\.\d+)?$/));

    const faseActualizada = {
      ...fase,
      fase:        overlay.querySelector("#cf-fase").value.trim() || fase.fase,
      nombre,
      descripcion: overlay.querySelector("#cf-desc").value.trim(),
      responsable: overlay.querySelector("#cf-responsable").value.trim(),
      color:       overlay.querySelector("#cf-color").value,
      semanaInicio:Math.max(1, Math.min(TOTAL_SEMANAS, parseInt(overlay.querySelector("#cf-inicio").value) || 1)),
      duracion:    Math.max(1, Math.min(TOTAL_SEMANAS, parseInt(overlay.querySelector("#cf-duracion").value) || 1)),
      estado:      overlay.querySelector("#cf-estado").value,
      controles,
    };

    if (esNueva) {
      cronogramaData.push(faseActualizada);
    } else {
      const idx = cronogramaData.findIndex(f => f.id === fase.id);
      if (idx >= 0) cronogramaData[idx] = faseActualizada;
    }

    guardarCronograma();
    overlay.remove();
    renderCronograma();
  };
}

// ── Init ──────────────────────────────────────────────────
cargarCronograma();
