// saved-forms-panel.js | Sistema SGSI - Panel de Formularios Guardados
function showSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (!panel) return;
  
  panel.classList.add("show");
  updateSavedFormsPanel();
  
  // Auto-cerrar después de 10 segundos
  setTimeout(() => {
    panel.classList.remove("show");
  }, 10000);
}

function hideSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (panel) panel.classList.remove("show");
}

function updateSavedFormsPanel() {
  const panel = document.getElementById("savedFormsPanel");
  if (!panel) return;
  
  // Limpiar todas las secciones
  panel.querySelectorAll(".saved-forms-section-list").forEach(list => {
    list.innerHTML = "";
  });
  
  // Agrupar formularios guardados por tema
  const savedByTheme = {};
  
  DATA.forEach((theme) => {
    savedByTheme[theme.id] = [];
    
    theme.controls.forEach((control) => {
      const record = records[control.code];
      if (record && record.demo !== "yes") {
        // Determinar el estado del control
        const isComplete = !record.draft;
        const isBlocked = control.locked === true;
        const isDraft = record.draft;
        
        savedByTheme[theme.id].push({
          code: control.code,
          title: control.title,
          isDraft: isDraft,
          isComplete: isComplete,
          isBlocked: isBlocked
        });
      }
    });
  });
  
  // Renderizar en cada sección
  DATA.forEach((theme) => {
    const sectionDiv = panel.querySelector(`[data-theme="${theme.id}"]`);
    if (!sectionDiv) return;
    
    const sectionList = sectionDiv.querySelector(".saved-forms-section-list");
    const sectionCount = sectionDiv.querySelector(".section-count");
    const items = savedByTheme[theme.id];
    
    if (sectionCount) sectionCount.textContent = items.length;
    
    if (items.length === 0) {
      sectionList.innerHTML = '<div style="color: var(--muted); font-size: 11px; padding: 6px; text-align: center; opacity: 0.7;">Sin formularios</div>';
      return;
    }
    
    let html = '';
    items.forEach((item) => {
      // Determinar clases de estado
      let statusClass = '';
      let statusIndicator = '';
      
      if (item.isBlocked) {
        statusClass = 'blocked';
        statusIndicator = 'blocked';
      } else if (item.isComplete) {
        statusClass = 'complete';
        statusIndicator = 'complete';
      } else if (item.isDraft) {
        statusClass = '';
        statusIndicator = 'draft';
      } else {
        statusClass = '';
        statusIndicator = '';
      }
      
      html += `
        <div class="saved-form-item ${statusClass}" onclick="openControl('${item.code}')" title="${item.title}">
          <span class="saved-form-code">${item.code}</span>
          <span class="saved-form-title">${item.title}</span>
          <span class="saved-form-status ${statusIndicator}"></span>
        </div>
      `;
    });
    
    sectionList.innerHTML = html;
  });
}

// Configurar botón de cerrar
document.addEventListener("DOMContentLoaded", () => {
  const closeBtn = document.getElementById("closeSavedForms");
  if (closeBtn) {
    closeBtn.addEventListener("click", hideSavedFormsPanel);
  }
});
