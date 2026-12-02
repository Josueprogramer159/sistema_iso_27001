// notifications.js | Cooperativa Segura - Sistema de notificaciones interactivas
function showNotification(message, type = "success", duration = 3000) {
  // Eliminar notificación anterior si existe
  const existing = document.getElementById("notification-toast");
  if (existing) existing.remove();

  // Crear contenedor de notificación
  const toast = document.createElement("div");
  toast.id = "notification-toast";
  toast.className = `notification-toast notification-${type}`;
  toast.setAttribute("role", "alert");
  toast.setAttribute("aria-live", "polite");

  // Crear icono
  const icon = document.createElement("span");
  icon.className = "notification-icon";
  icon.innerHTML = getIcon(type);

  // Crear contenido
  const content = document.createElement("div");
  content.className = "notification-content";

  const text = document.createElement("p");
  text.className = "notification-text";
  text.textContent = message;
  content.appendChild(text);

  // Crear barra de progreso
  const progress = document.createElement("div");
  progress.className = "notification-progress";
  content.appendChild(progress);

  // Crear botón de cerrar
  const closeBtn = document.createElement("button");
  closeBtn.className = "notification-close";
  closeBtn.innerHTML = "×";
  closeBtn.setAttribute("aria-label", "Cerrar notificación");
  closeBtn.onclick = () => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  };

  // Armar la notificación
  toast.appendChild(icon);
  toast.appendChild(content);
  toast.appendChild(closeBtn);

  // Agregar al documento
  document.body.appendChild(toast);

  // Trigger animación de entrada
  setTimeout(() => {
    toast.classList.add("show");
  }, 10);

  // Auto-cerrar después de la duración
  if (duration > 0) {
    const timer = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, duration);

    // Extender duración si el usuario pasa el mouse
    toast.addEventListener("mouseenter", () => clearTimeout(timer));
  }

  return toast;
}

function getIcon(type) {
  const icons = {
    success: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    error: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    warning: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    info: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
  };
  return icons[type] || icons.info;
}

// Alias para compatibilidad con código existente
window.showSuccess = (msg, duration = 3000) => showNotification(msg, "success", duration);
window.showError = (msg, duration = 4000) => showNotification(msg, "error", duration);
window.showWarning = (msg, duration = 3500) => showNotification(msg, "warning", duration);
window.showInfo = (msg, duration = 3000) => showNotification(msg, "info", duration);
