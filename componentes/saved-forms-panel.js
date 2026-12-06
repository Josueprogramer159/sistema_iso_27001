// saved-forms-panel.js | Sistema SGSI - Panel de Formularios Guardados (Enhanced)
let _savedPanelTimer = null;

function showSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (!panel) return;
  
  updateSavedFormsPanel();
  panel.classList.add("show");
  
  // Cancelar timer previo antes de crear uno nuevo
  if (_savedPanelTimer) clearTimeout(_savedPanelTimer);
  _savedPanelTimer = setTimeout(() => {
    panel.classList.remove("show");
    _savedPanelTimer = null;
  }, 6000);
}

function hideSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (panel) panel.classList.remove("show");
}

function updateSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (!panel) return;
  
  // Agrupar formularios guardados por tema
  const savedByTheme = {};
  let totalSaved = 0;
  
  DATA.forEach((theme) => {
    savedByTheme[theme.id] = {
      complete: [],
      draft: [],
      partial: []
    };
    
    theme.controls.forEach((control) => {
      const record = records[control.code];
      if (record && record.demo !== "yes") {
        totalSaved++;
        
        const isDraft = !!record.draft;
        // Usar la misma función que valida el formulario
        const isComplete = !isDraft && typeof recordComplete === "function" && recordComplete(control.code);
        
        const item = {
          code: control.code,
          title: control.title,
          isDraft,
          isComplete,
          theme
        };
        
        if (isComplete)       savedByTheme[theme.id].complete.push(item);
        else if (isDraft)     savedByTheme[theme.id].draft.push(item);
        else                  savedByTheme[theme.id].partial.push(item);
      }
    });
  });
  
  // Actualizar header con total
  const header = panel.querySelector(".saved-forms-header");
  if (header) {
    const countSpan = header.querySelector(".total-saved-count");
    if (countSpan) countSpan.textContent = totalSaved;
  }
  
  // Renderizar en cada sección
  DATA.forEach((theme) => {
    const sectionDiv = panel.querySelector(`[data-theme="${theme.id}"]`);
    if (!sectionDiv) return;
    
    const sectionList = sectionDiv.querySelector(".saved-forms-section-list");
    const sectionCount = sectionDiv.querySelector(".section-count");
    const items = savedByTheme[theme.id];
    
    const totalItems = items.complete.length + items.draft.length + items.partial.length;
    if (sectionCount) sectionCount.textContent = totalItems;
    
    if (totalItems === 0) {
      sectionList.innerHTML = `
        <div class="empty-state-compact">
          <span style="font-size: 12px;">Sin formularios</span>
        </div>
      `;
      return;
    }
    
    let html = '';
    
    // Renderizar items completos
    items.complete.forEach((item) => {
      html += `
        <div class="saved-form-item item-complete" onclick="openControl('${item.code}')" title="${item.title}">
          <div class="item-badge complete">✓</div>
          <div class="item-content">
            <div class="item-code">${item.code}</div>
            <div class="item-title">${item.title}</div>
          </div>
        </div>
      `;
    });
    
    // Renderizar items parciales
    items.partial.forEach((item) => {
      html += `
        <div class="saved-form-item item-partial" onclick="openControl('${item.code}')" title="${item.title}">
          <div class="item-badge partial">◐</div>
          <div class="item-content">
            <div class="item-code">${item.code}</div>
            <div class="item-title">${item.title}</div>
          </div>
        </div>
      `;
    });
    
    // Renderizar drafts
    items.draft.forEach((item) => {
      html += `
        <div class="saved-form-item item-draft" onclick="openControl('${item.code}')" title="${item.title}">
          <div class="item-badge draft">◇</div>
          <div class="item-content">
            <div class="item-code">${item.code}</div>
            <div class="item-title">${item.title}</div>
          </div>
        </div>
      `;
    });
    
    sectionList.innerHTML = html || '<div class="empty-state-compact"><span>Sin formularios</span></div>';
  });
}

// Configurar interacciones
document.addEventListener("DOMContentLoaded", () => {
  const closeBtn = document.getElementById("closeSavedForms");
  if (closeBtn) {
    closeBtn.addEventListener("click", hideSavedFormsPanel);
  }
  
  // Expandir/colapsar secciones al hacer click en el título
  document.addEventListener("click", (e) => {
    const sectionTitle = e.target.closest(".saved-forms-section-title");
    if (sectionTitle) {
      const section = sectionTitle.closest(".saved-forms-section");
      if (section) {
        section.classList.toggle("collapsed");
      }
    }
  });
});
