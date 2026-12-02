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
        savedByTheme[theme.id].push({
          code: control.code,
          title: control.title,
          isDraft: record.draft
        });
      }
    });
  });
  
  // Renderizar en cada sección
  DATA.forEach((theme) => {
    const sectionList = panel.querySelector(`[data-theme="${theme.id}"] .saved-forms-section-list`);
    const sectionCount = panel.querySelector(`[data-theme="${theme.id}"] .section-count`);
    const items = savedByTheme[theme.id];
    
    if (sectionCount) sectionCount.textContent = items.length;
    
    if (items.length === 0) {
      sectionList.innerHTML = '<div style="color: var(--muted); font-size: 11px; padding: 6px; text-align: center; opacity: 0.7;">Sin formularios</div>';
      return;
    }
    
    let html = '';
    items.forEach((item) => {
      html += `
        <div class="saved-form-item" onclick="openControl('${item.code}')" title="${item.title}">
          <span class="saved-form-code">${item.code}</span>
          <span class="saved-form-title">${item.title}</span>
          <span class="saved-form-status${item.isDraft ? ' draft' : ''}"></span>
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

// Interceptar persist para mostrar el panel
const originalPersist = typeof persist === "function" ? persist : () => false;
