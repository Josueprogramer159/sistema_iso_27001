// bulk-import.js | Bulk CSV Import para Sistema SGSI
// Importa múltiples registros de controles desde CSV

const BULK_IMPORT = {
  storageKey: "cooperativa-iso27001-formats-v1",
  
  /**
   * Parsea CSV simple: primera fila es header
   * @param {string} csvText Contenido del CSV
   * @returns {Array} Array de objetos {header: valor}
   */
  parseCSV(csvText) {
    const lines = csvText.split("\n").map(line => line.trim()).filter(line => line);
    if (lines.length < 2) return [];
    
    const headers = lines[0]
      .split(",")
      .map(h => h.trim().toLowerCase().replace(/[^\w]/g, ""));
    
    return lines.slice(1).map((line, idx) => {
      const values = this.parseCSVLine(line);
      const record = {};
      headers.forEach((header, i) => {
        if (i < values.length) {
          record[header] = values[i].trim();
        }
      });
      return { rowIndex: idx + 2, ...record }; // rowIndex para reportes
    });
  },
  
  /**
   * Parsea una línea CSV respetando comillas
   */
  parseCSVLine(line) {
    const result = [];
    let current = "";
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  },
  
  /**
   * Valida y normaliza datos de un registro
   * @param {Object} row Datos del CSV parseados
   * @param {string} controlCode Código del control (ej: A.5.1)
   * @returns {Object} {valid: bool, data: Object, errors: Array}
   */
  validateRow(row, controlCode) {
    const errors = [];
    const data = {
      revision: "",
      cooperative: "",
      owner: "",
      applicability: "Por evaluar",
      status: "Sin evaluar",
      date: "",
      reviewer: "",
      scope: "",
      justification: "",
      risk: "",
      implementation: "",
      evidence: "",
      findings: "",
      improvement: "",
      actionOwner: "",
      deadline: "",
      verification: "",
      savedAt: new Date().toISOString(),
    };
    
    // Mapeo flexible de columnas
    const fieldMap = {
      "revision": ["revision", "revisión"],
      "cooperative": ["cooperative", "empresa", "cooperativa", "nombre"],
      "owner": ["owner", "responsable", "propietario"],
      "applicability": ["applicability", "aplicabilidad", "aplica"],
      "status": ["status", "estado", "estadoimplementacion"],
      "date": ["date", "fecha", "fechaevaluacion"],
      "reviewer": ["reviewer", "evaluador", "evaluadopor"],
      "scope": ["scope", "proceso", "sistema"],
      "justification": ["justification", "justificación", "justificacion"],
      "risk": ["risk", "riesgo", "riesgos"],
      "implementation": ["implementation", "implementación", "implementacion", "medidas"],
      "evidence": ["evidence", "evidencias", "evidencia"],
      "findings": ["findings", "hallazgos", "hallazgo"],
      "improvement": ["improvement", "mejora", "acción", "accion"],
      "actionOwner": ["actionowner", "responsableacción", "responsableaccion"],
      "deadline": ["deadline", "fechaobjetivo", "fechalimite"],
      "verification": ["verification", "verificación", "verificacion"],
    };
    
    // Buscar y asignar valores con mapeo flexible
    Object.entries(fieldMap).forEach(([field, aliases]) => {
      for (const alias of aliases) {
        if (row[alias] !== undefined && row[alias].trim()) {
          const value = row[alias].trim();
          
          // Validación por campo
          if (field === "cooperative" || field === "owner") {
            if (value.length < 3) {
              errors.push(`${field}: mínimo 3 caracteres`);
            } else {
              data[field] = value;
            }
          } else if (field === "applicability") {
            const valid = ["Por evaluar", "Aplica", "No aplica"];
            data[field] = valid.includes(value) ? value : "Por evaluar";
          } else if (field === "status") {
            const valid = ["Sin evaluar", "Pendiente", "En proceso", "Implementado", "Verificado", "No aplica"];
            data[field] = valid.includes(value) ? value : "Sin evaluar";
          } else if (field === "date" || field === "deadline") {
            if (/^\d{4}-\d{2}-\d{2}/.test(value) || /^\d{2}\/\d{2}\/\d{4}/.test(value)) {
              data[field] = value;
            }
          } else if (field === "scope" || field === "justification" || field === "risk" || 
                     field === "implementation" || field === "evidence" || field === "findings" || 
                     field === "improvement" || field === "verification") {
            if (value.length >= 20) {
              data[field] = value;
            }
          } else {
            data[field] = value;
          }
          break; // usa el primer alias encontrado
        }
      }
    });
    
    // Validaciones obligatorias
    if (!data.cooperative) errors.push("Falta nombre de empresa");
    if (!data.owner) errors.push("Falta responsable del control");
    
    return {
      valid: errors.length === 0,
      data,
      errors
    };
  },
  
  /**
   * Importa registros en bulk a localStorage
   * @param {Array} rows Array de objetos validados
   * @returns {Object} {success: Array, failed: Array}
   */
  importRows(rows, controlCode) {
    const success = [];
    const failed = [];
    
    try {
      let records = {};
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        try {
          records = JSON.parse(stored);
        } catch (e) {
          console.error("Error parsing existing records:", e);
        }
      }
      
      rows.forEach(row => {
        const validation = this.validateRow(row, controlCode);
        
        if (validation.valid) {
          // Generar ID único para este registro (control + timestamp)
          const recordId = `${controlCode}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
          // Almacenar record
          records[recordId] = {
            ...validation.data,
            controlCode,
            importedAt: new Date().toISOString(),
          };
          
          success.push({
            rowIndex: row.rowIndex,
            company: validation.data.cooperative,
            recordId
          });
        } else {
          failed.push({
            rowIndex: row.rowIndex,
            errors: validation.errors
          });
        }
      });
      
      // Guardar en localStorage
      if (success.length > 0) {
        localStorage.setItem(this.storageKey, JSON.stringify(records));
      }
      
      return { success, failed };
    } catch (error) {
      console.error("Import error:", error);
      return { success: [], failed: [{ error: error.message }] };
    }
  },
  
  /**
   * Interfaz de UI para seleccionar archivo e importar
   */
  showImportDialog() {
    // Crear overlay modal
    const overlay = document.createElement("div");
    overlay.className = "bulk-import-overlay";
    overlay.innerHTML = `
      <div class="bulk-import-modal">
        <div class="bulk-import-header">
          <h3>Importar Registros en Bulk (CSV)</h3>
          <button type="button" class="bulk-import-close" aria-label="Cerrar">×</button>
        </div>
        
        <div class="bulk-import-body">
          <p class="bulk-import-help">
            Sube un archivo CSV con columnas como: <code>Empresa, Responsable, Aplicabilidad, Estado, Implementación, Evidencias</code>
          </p>
          
          <label class="bulk-import-file-input">
            <input type="file" accept=".csv,.txt" id="bulkImportFile" />
            <span class="bulk-import-file-label">Selecciona un archivo CSV</span>
          </label>
          
          <div id="bulkImportPreview" class="bulk-import-preview" hidden>
            <h4>Vista previa: <span id="previewRowCount">0</span> registros</h4>
            <div class="bulk-import-preview-table">
              <table>
                <thead id="previewHeader"></thead>
                <tbody id="previewBody"></tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div class="bulk-import-footer">
          <button type="button" class="bulk-import-cancel" id="bulkImportCancel">Cancelar</button>
          <button type="button" class="primary bulk-import-submit" id="bulkImportSubmit" disabled>Importar</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(overlay);
    
    let parsedRows = [];
    const fileInput = overlay.querySelector("#bulkImportFile");
    const preview = overlay.querySelector("#bulkImportPreview");
    const previewTable = overlay.querySelector("table");
    const submitBtn = overlay.querySelector("#bulkImportSubmit");
    const closeBtn = overlay.querySelector(".bulk-import-close");
    const cancelBtn = overlay.querySelector("#bulkImportCancel");
    
    // Detectar selección de archivo
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        parsedRows = this.parseCSV(event.target.result);
        
        if (parsedRows.length === 0) {
          this.showNotification("El archivo CSV está vacío", "error");
          return;
        }
        
        // Mostrar preview
        this.renderPreview(parsedRows, previewTable);
        preview.hidden = false;
        overlay.querySelector("#previewRowCount").textContent = parsedRows.length;
        submitBtn.disabled = false;
      };
      reader.readAsText(file);
    });
    
    // Botón Importar
    submitBtn.addEventListener("click", () => {
      if (parsedRows.length === 0) return;
      
      // Usar primer control como destino (podría hacerse dinámico)
      const controlCode = DATA[0]?.controls[0]?.code || "A.5.1";
      const result = this.importRows(parsedRows, controlCode);
      
      // Mostrar resultados
      this.showImportResults(result, overlay);
    });
    
    // Cerrar modal
    const close = () => overlay.remove();
    closeBtn.addEventListener("click", close);
    cancelBtn.addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
  },
  
  /**
   * Renderiza preview de registros parseados
   */
  renderPreview(rows, table) {
    if (rows.length === 0) return;
    
    const firstRow = rows[0];
    const headers = Object.keys(firstRow).filter(k => k !== "rowIndex");
    
    // Encabezados
    const thead = table.querySelector("thead");
    thead.innerHTML = `
      <tr>
        ${headers.map(h => `<th>${h}</th>`).join("")}
      </tr>
    `;
    
    // Primeras 5 filas como preview
    const tbody = table.querySelector("tbody");
    tbody.innerHTML = rows.slice(0, 5)
      .map(row => `
        <tr>
          ${headers.map(h => `<td>${(row[h] || "").substring(0, 20)}</td>`).join("")}
        </tr>
      `)
      .join("");
    
    if (rows.length > 5) {
      tbody.innerHTML += `<tr><td colspan="${headers.length}" style="text-align: center; color: #666;">... ${rows.length - 5} registros más</td></tr>`;
    }
  },
  
  /**
   * Muestra resultados de la importación
   */
  showImportResults(result, importModal) {
    const { success, failed } = result;
    
    // Crear modal de resultados
    const resultsOverlay = document.createElement("div");
    resultsOverlay.className = "bulk-import-overlay";
    resultsOverlay.innerHTML = `
      <div class="bulk-import-modal">
        <div class="bulk-import-header">
          <h3>Resultado de Importación</h3>
        </div>
        
        <div class="bulk-import-body">
          <div class="bulk-import-stats">
            <div class="stat-box stat-success">
              <strong>${success.length}</strong>
              <span>Registros importados ✓</span>
            </div>
            ${failed.length > 0 ? `
              <div class="stat-box stat-failed">
                <strong>${failed.length}</strong>
                <span>Registros con error ✗</span>
              </div>
            ` : ""}
          </div>
          
          ${failed.length > 0 ? `
            <div class="bulk-import-errors">
              <h4>Errores encontrados:</h4>
              <ul>
                ${failed.map(f => `
                  <li>
                    Fila ${f.rowIndex}: ${f.errors?.join(", ") || "Error desconocido"}
                  </li>
                `).join("")}
              </ul>
            </div>
          ` : ""}
        </div>
        
        <div class="bulk-import-footer">
          <button type="button" class="primary bulk-import-done">Listo</button>
        </div>
      </div>
    `;
    
    importModal.remove();
    document.body.appendChild(resultsOverlay);
    
    // Click en "Listo"
    resultsOverlay.querySelector(".bulk-import-done").addEventListener("click", () => {
      resultsOverlay.remove();
      
      // Actualizar UI si existe función
      if (typeof renderControls === "function") {
        renderControls();
      }
      
      // Toast de éxito
      this.showNotification(
        `✓ ${success.length} registros importados exitosamente`,
        "success",
        3000
      );
    });
  },
  
  /**
   * Muestra notificación tipo toast
   */
  showNotification(message, type = "info", duration = 3000) {
    const toast = document.createElement("div");
    toast.className = `bulk-import-toast bulk-import-toast-${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Fade in
    setTimeout(() => toast.classList.add("bulk-import-toast-show"), 10);
    
    // Fade out después de duration
    if (duration > 0) {
      setTimeout(() => {
        toast.classList.remove("bulk-import-toast-show");
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }
  }
};

// Inicializar cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  // Buscar o crear botón de Bulk Import en topbar
  const topActions = document.querySelector(".top-actions");
  if (topActions && !document.getElementById("bulkImportBtn")) {
    const btn = document.createElement("button");
    btn.id = "bulkImportBtn";
    btn.className = "secondary";
    btn.textContent = "📥 Importar CSV";
    btn.addEventListener("click", () => BULK_IMPORT.showImportDialog());
    topActions.insertBefore(btn, topActions.lastChild);
  }
});
