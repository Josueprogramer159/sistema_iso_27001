// saved-forms-modal.js | Panel Completo de Formularios Guardados (Enhanced)

const SAVED_FORMS_MODAL = {
  /**
   * Abre la ventana modal completa de formularios guardados
   */
  open() {
    const modal = document.getElementById("savedFormsModal");
    if (!modal) return;
    
    this.updateModalContent();
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  },
  
  /**
   * Cierra la ventana modal
   */
  close() {
    const modal = document.getElementById("savedFormsModal");
    if (modal) {
      modal.classList.remove("show");
      document.body.style.overflow = "";
    }
  },
  
  /**
   * Actualiza el contenido del modal
   */
  updateModalContent() {
    const modal = document.getElementById("savedFormsModal");
    if (!modal) return;
    
    // Recopilar datos agrupados
    const stats = this.getStats();
    const byTheme = this.groupByTheme();
    
    // Actualizar header con stats
    this.updateHeaderStats(stats);
    
    // Actualizar tabs
    this.updateTabs(byTheme);
  },
  
  /**
   * Calcula estadísticas generales
   */
  getStats() {
    let total = 0;
    let complete = 0;
    let partial = 0;
    let draft = 0;
    
    DATA.forEach((theme) => {
      theme.controls.forEach((control) => {
        const record = records[control.code];
        if (record && record.demo !== "yes") {
          total++;
          
          if (record.draft) {
            draft++;
          } else if (record.cooperative && record.owner) {
            complete++;
          } else {
            partial++;
          }
        }
      });
    });
    
    return { total, complete, partial, draft };
  },
  
  /**
   * Agrupa controles por tema
   */
  groupByTheme() {
    const grouped = {};
    
    DATA.forEach((theme) => {
      grouped[theme.id] = {
        theme,
        complete: [],
        partial: [],
        draft: []
      };
      
      theme.controls.forEach((control) => {
        const record = records[control.code];
        if (record && record.demo !== "yes") {
          const item = {
            code: control.code,
            title: control.title,
            record,
            control
          };
          
          if (record.draft) {
            grouped[theme.id].draft.push(item);
          } else if (record.cooperative && record.owner) {
            grouped[theme.id].complete.push(item);
          } else {
            grouped[theme.id].partial.push(item);
          }
        }
      });
    });
    
    return grouped;
  },
  
  /**
   * Actualiza las estadísticas en el header
   */
  updateHeaderStats(stats) {
    const statCards = document.querySelectorAll(".modal-stat-card");
    if (statCards.length === 0) return;
    
    const stats_data = [
      { class: "stat-total", value: stats.total, label: "Total guardados" },
      { class: "stat-complete", value: stats.complete, label: "Completos" },
      { class: "stat-partial", value: stats.partial, label: "Parciales" },
      { class: "stat-draft", value: stats.draft, label: "Borradores" }
    ];
    
    statCards.forEach((card, idx) => {
      if (stats_data[idx]) {
        const data = stats_data[idx];
        card.className = `modal-stat-card ${data.class}`;
        card.innerHTML = `
          <div class="stat-value">${data.value}</div>
          <div class="stat-label">${data.label}</div>
        `;
      }
    });
  },
  
  /**
   * Actualiza los tabs con contenido
   */
  updateTabs(byTheme) {
    const tabsContainer = document.getElementById("modalSavedFormsTabs");
    if (!tabsContainer) return;
    
    // Crear tabs
    let tabsHtml = '';
    Object.values(byTheme).forEach((group, idx) => {
      const total = group.complete.length + group.partial.length + group.draft.length;
      tabsHtml += `
        <button class="modal-tab ${idx === 0 ? "active" : ""}" data-theme="${group.theme.id}">
          <span class="tab-icon">${this.getThemeIcon(group.theme.id)}</span>
          <span class="tab-name">${group.theme.title}</span>
          <span class="tab-count">${total}</span>
        </button>
      `;
    });
    
    tabsContainer.innerHTML = tabsHtml;
    
    // Agregar listeners a tabs
    tabsContainer.querySelectorAll(".modal-tab").forEach((tab) => {
      tab.addEventListener("click", (e) => {
        document.querySelectorAll(".modal-tab").forEach(t => t.classList.remove("active"));
        e.target.closest(".modal-tab").classList.add("active");
        
        const themeId = e.target.closest(".modal-tab").dataset.theme;
        this.showThemeContent(themeId, byTheme);
      });
    });
    
    // Mostrar contenido del primer tab
    this.showThemeContent(Object.values(byTheme)[0].theme.id, byTheme);
  },
  
  /**
   * Muestra el contenido de un tema específico
   */
  showThemeContent(themeId, byTheme) {
    const contentArea = document.getElementById("modalSavedFormsContent");
    if (!contentArea) return;
    
    const group = byTheme[themeId];
    if (!group) return;
    
    const total = group.complete.length + group.partial.length + group.draft.length;
    
    let html = `
      <div class="theme-header">
        <div>
          <h3>${group.theme.title}</h3>
          <p>${group.theme.desc || group.theme.title}</p>
        </div>
        <div class="theme-stats-inline">
          <span class="inline-stat complete">${group.complete.length} completos</span>
          <span class="inline-stat partial">${group.partial.length} parciales</span>
          <span class="inline-stat draft">${group.draft.length} borradores</span>
        </div>
      </div>
    `;
    
    // Sección de completos
    if (group.complete.length > 0) {
      html += `
        <div class="forms-section">
          <div class="section-header">
            <span class="section-status-badge complete">✓</span>
            <h4>Completados (${group.complete.length})</h4>
          </div>
          <div class="forms-grid">
            ${this.renderFormCards(group.complete)}
          </div>
        </div>
      `;
    }
    
    // Sección de parciales
    if (group.partial.length > 0) {
      html += `
        <div class="forms-section">
          <div class="section-header">
            <span class="section-status-badge partial">◐</span>
            <h4>En desarrollo (${group.partial.length})</h4>
          </div>
          <div class="forms-grid">
            ${this.renderFormCards(group.partial)}
          </div>
        </div>
      `;
    }
    
    // Sección de borradores
    if (group.draft.length > 0) {
      html += `
        <div class="forms-section">
          <div class="section-header">
            <span class="section-status-badge draft">◇</span>
            <h4>Borradores (${group.draft.length})</h4>
          </div>
          <div class="forms-grid">
            ${this.renderFormCards(group.draft)}
          </div>
        </div>
      `;
    }
    
    if (total === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <p>No hay formularios guardados en esta categoría</p>
        </div>
      `;
    }
    
    contentArea.innerHTML = html;
  },
  
  /**
   * Renderiza cards individuales de formularios
   */
  renderFormCards(items) {
    return items.map(item => {
      const record = item.record;
      const statusBadge = record.draft ? "draft" : 
                         (record.cooperative && record.owner ? "complete" : "partial");
      
      let statusText = "Borrador";
      if (record.draft === false && record.cooperative && record.owner) {
        statusText = "Completado";
      } else if (!record.cooperative || !record.owner) {
        statusText = "Parcial";
      }
      
      // Extrae información clave del registro
      const company = record.cooperative || "Sin empresa";
      const owner = record.owner || "Sin responsable";
      const applicability = record.applicability || "Por evaluar";
      const status = record.status || "Sin evaluar";
      const savedDate = record.savedAt ? new Date(record.savedAt).toLocaleDateString("es") : "N/A";
      
      return `
        <div class="form-card" onclick="openControl('${item.code}')">
          <div class="card-header">
            <span class="card-code">${item.code}</span>
            <span class="card-status ${statusBadge}">${statusText}</span>
          </div>
          
          <div class="card-title">${item.title}</div>
          
          <div class="card-info">
            <div class="info-row">
              <span class="info-label">Empresa:</span>
              <span class="info-value">${this.truncate(company, 30)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Responsable:</span>
              <span class="info-value">${this.truncate(owner, 25)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Aplicabilidad:</span>
              <span class="info-value">${applicability}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Estado:</span>
              <span class="info-value">${status}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Guardado:</span>
              <span class="info-value">${savedDate}</span>
            </div>
          </div>
          
          <div class="card-actions">
            <button class="btn-edit" title="Editar">✎ Editar</button>
            <button class="btn-export" title="Exportar" onclick="event.stopPropagation(); exportControl('${item.code}')">↓ Exportar</button>
            <button class="btn-delete" title="Eliminar" onclick="event.stopPropagation(); deleteControl('${item.code}')">🗑 Eliminar</button>
          </div>
        </div>
      `;
    }).join("");
  },
  
  /**
   * Obtiene el ícono para cada tema
   */
  getThemeIcon(themeId) {
    const icons = {
      organizacionales: "📋",
      personas: "👥",
      fisicos: "🏢",
      tecnologicos: "💻"
    };
    return icons[themeId] || "📄";
  },
  
  /**
   * Trunca texto a longitud específica
   */
  truncate(text, length) {
    if (text.length <= length) return text;
    return text.substring(0, length) + "...";
  }
};

// Función auxiliar para eliminar control
function deleteControl(code) {
  if (confirm(`¿Estás seguro de que quieres eliminar el registro ${code}?`)) {
    delete records[code];
    localStorage.setItem("cooperativa-iso27001-formats-v1", JSON.stringify(records));
    
    // Actualizar UI
    if (typeof renderControls === "function") renderControls();
    if (typeof updateSavedFormsPanel === "function") updateSavedFormsPanel();
    SAVED_FORMS_MODAL.updateModalContent();
    
    // Toast
    if (typeof showNotification === "function") {
      showNotification(`Control ${code} eliminado`);
    }
  }
}

// Inicializar cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  // Botón para abrir modal desde el sidebar
  const completedToggle = document.getElementById("completedToggle");
  if (completedToggle) {
    completedToggle.addEventListener("click", () => SAVED_FORMS_MODAL.open());
  }
  
  // Botón para cerrar modal
  const closeBtn = document.getElementById("closeModalSavedForms");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => SAVED_FORMS_MODAL.close());
  }
  
  // Cerrar al hacer click en el backdrop
  const modal = document.getElementById("savedFormsModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        SAVED_FORMS_MODAL.close();
      }
    });
  }
  
  // Tecla Escape para cerrar
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      SAVED_FORMS_MODAL.close();
    }
  });
});
