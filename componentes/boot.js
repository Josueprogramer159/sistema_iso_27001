// Start the dashboard after forms, export and validation are ready.
const paintControls = renderControls;
renderControls = function () {
  paintControls();
  refreshMetrics();
};
overview();

// TEMA OSCURO/CLARO
(function() {
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.querySelector('.theme-icon');
  
  // Detectar preferencia del sistema
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light');
  
  // Aplicar tema inicial
  if (savedTheme === 'dark') {
    html.setAttribute('data-theme', 'dark');
    if (themeIcon) themeIcon.textContent = '☀️';
  } else {
    html.removeAttribute('data-theme');
    if (themeIcon) themeIcon.textContent = '🌙';
  }
  
  // Toggle del tema
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = html.getAttribute('data-theme') === 'dark';
      
      if (isDark) {
        html.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeIcon.textContent = '🌙';
      } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeIcon.textContent = '☀️';
      }
      
      // Efecto visual
      themeToggle.style.transform = 'scale(1.1)';
      setTimeout(() => {
        themeToggle.style.transform = 'scale(1)';
      }, 150);
    });
  }
  
  // Escuchar cambios de preferencia del sistema
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const newTheme = e.matches ? 'dark' : 'light';
    if (localStorage.getItem('theme') === null) {
      if (newTheme === 'dark') {
        html.setAttribute('data-theme', 'dark');
        if (themeIcon) themeIcon.textContent = '☀️';
      } else {
        html.removeAttribute('data-theme');
        if (themeIcon) themeIcon.textContent = '🌙';
      }
    }
  });
})();

// BACKUP Y RESTORE - Event Listeners
(function() {
  const downloadBtn = document.getElementById('downloadBackupBtn');
  const restoreBtn = document.getElementById('restoreBackupBtn');
  const fileInput = document.getElementById('restoreBackupFile');
  
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      downloadBackup();
    });
  }
  
  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      fileInput.click();
    });
  }
  
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        restoreBackup(file);
        // Limpiar el input para permitir seleccionar el mismo archivo de nuevo
        fileInput.value = '';
      }
    });
  }
  
  // Actualizar timestamp del respaldo al cargar
  if (typeof updateBackupStatus === 'function') {
    updateBackupStatus();
  }
})();
