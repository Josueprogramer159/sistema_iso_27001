# ✅ Sistema de Checklists - Documentación

## ¿QUÉ ES?

El sistema de checklists permite desglosar cada control ISO 27001 en **subtareas concretas y verificables**. Cuando abres un control, verás:

1. **Plan de Implementación** - Lista de tareas que debes completar
2. **Progreso Visual** - Barra que muestra cuántas tareas completaste
3. **Persistencia** - Tus checkmarks se guardan automáticamente

---

## CARACTERÍSTICAS

### ✅ **Checklists Integrados para 12 Controles**

Los siguientes controles tienen checklists predefinidos:

| Código | Título | Tareas |
|--------|--------|--------|
| A.5.1 | Políticas de seguridad | 5 tareas |
| A.5.2 | Roles y responsabilidades | 5 tareas |
| A.5.3 | Separación de funciones | 5 tareas |
| A.5.4 | Compromiso de la dirección | 5 tareas |
| A.5.5 | Relación con autoridades | 5 tareas |
| A.6.1 | Verificación de candidatos | 5 tareas |
| A.6.2 | Condiciones laborales | 5 tareas |
| A.6.3 | Formación y concienciación | 5 tareas |
| A.6.5 | Cambios y salida del personal | 5 tareas |
| A.5.9 | Inventario de activos | 5 tareas |
| A.5.12 | Clasificación de datos | 5 tareas |
| A.5.24 | Preparación para incidentes | 5 tareas |
| A.5.30 | Continuidad de las TIC | 5 tareas |

### 📊 **Visualización de Progreso**

**En el Formulario Abierto:**
- Título "Plan de Implementación"
- Barra de progreso horizontal
- Contador visual (ej: 3/5)
- Lista de checkboxes por tarea

**En la Lista de Controles:**
- Mini-barra dentro de cada control
- Porcentaje de completitud
- Tooltip al pasar el mouse

### 💾 **Almacenamiento Independiente**

- Los checklists se guardan en `localStorage` con clave `cooperativa-iso27001-checklists-v1`
- Separado del formulario principal para mayor flexibilidad
- Persiste incluso si cambias de navegador (dentro del mismo navegador)

### ⚡ **Características Técnicas**

- Interfaz reactiva sin recargar
- Toggles instantáneos de tareas
- Sincronización automática con localStorage
- Compatible con tema claro/oscuro
- Responsive en mobile

---

## CÓMO USARLO

### Paso 1: Abrir un Control
Haz clic en cualquier control que tenga checklist (ej: A.5.1 - Políticas de seguridad)

### Paso 2: Ver el Plan de Implementación
En la parte superior del formulario verás la sección "Plan de Implementación" con:
- Título de la subtarea
- Checkbox sin marcar

### Paso 3: Marcar Tareas
- Haz clic en el checkbox para marcar una tarea como completada
- Verás un efecto visual (checkmark ✓)
- La barra de progreso se actualiza automáticamente
- Se guarda en localStorage al instante

### Paso 4: Monitorear Progreso
- La barra muestra: "2/5" (2 de 5 tareas completadas) = 40%
- Cambio de color: Gris (pendiente) → Verde (completada)

---

## ESTRUCTURA DE DATOS

### En `checklists.js`

```javascript
const CONTROL_CHECKLISTS = {
  "A.5.1": {
    title: "Políticas de seguridad",
    tasks: [
      { id: "draft", text: "Redactar política de seguridad" },
      { id: "approve", text: "Obtener aprobación de la dirección" },
      // ... más tareas
    ],
  },
  // ... más controles
};
```

### En localStorage

```json
{
  "A.5.1": {
    "draft": true,
    "approve": true,
    "communicate": false,
    "acknowledge": false,
    "review": false
  }
}
```

---

## API DE FUNCIONES

### Funciones Públicas

#### `getControlChecklist(controlCode)`
Retorna el objeto checklist para un control, o `null` si no existe.

```javascript
getControlChecklist("A.5.1")
// { title: "Políticas de seguridad", tasks: [...] }
```

#### `getChecklistProgress(controlCode)`
Retorna objeto con progreso: `{ total, completed, percentage }`

```javascript
getChecklistProgress("A.5.1")
// { total: 5, completed: 2, percentage: 40 }
```

#### `toggleChecklistTask(controlCode, taskId)`
Marca/desmarca una tarea y guarda en localStorage.

```javascript
toggleChecklistTask("A.5.1", "draft")
// Marca "draft" como completada y renderiza UI
```

#### `renderChecklistUI(controlCode)`
Renderiza la interfaz HTML del checklist en `#checklistContainer`.

```javascript
renderChecklistUI("A.5.1")
// Dibuja todo el HTML con checkboxes actualizados
```

#### `renderChecklistBar(controlCode)`
Retorna HTML de mini-barra para lista de controles (uso interno).

#### `persistChecklists()`
Guarda estado actual en localStorage.

#### `resetChecklistContainer()`
Limpia el contenedor de checklists (usado al cerrar formulario).

---

## CÓMO AGREGAR MÁS CONTROLES

### 1. Editar `componentes/checklists.js`

Busca la sección `CONTROL_CHECKLISTS` y agrega:

```javascript
const CONTROL_CHECKLISTS = {
  // ... controles existentes
  
  "A.5.6": {
    title: "Redes de especialistas",
    tasks: [
      { id: "research", text: "Investigar redes de seguridad disponibles" },
      { id: "subscribe", text: "Suscribirse a redes relevantes" },
      { id: "designate", text: "Designar responsable de seguimiento" },
      { id: "monitor", text: "Monitorear alertas regularmente" },
      { id: "share", text: "Compartir alertas con el equipo" },
    ],
  },
  
  // ... más controles
};
```

### 2. Guardar archivo
Automáticamente se sincronizará cuando abras ese control.

### 3. Verificar en la UI
Abre el control y verifica que aparezca el checklist.

---

## ESTILOS CSS

Todos los estilos están en `componentes/styles.css`:

- `.checklist-section` - Contenedor principal
- `.checklist-header` - Título y barra de progreso
- `.checklist-tasks` - Lista de tareas
- `.checklist-task` - Item individual
- `.checklist-task.completed` - Estado completado
- `.progress-bar-small` - Barra visual de progreso
- `.checklist-mini` - Mini-barra en lista de controles

---

## TEMAS (LIGHT/DARK)

Los checklists respetan el tema actual:

**Modo Claro:**
- Fondo gris claro (#f9f9f9)
- Checkboxes azules (--aqua)
- Completados en verde (--good)

**Modo Oscuro:**
- Fondo oscuro (#0d1117)
- Checkboxes azules claros (#58a6ff)
- Completados en verde claro (#3fb950)

---

## LIMITACIONES ACTUALES

1. **12 controles predefinidos** - Solo estos tienen checklists
2. **Sin sincronización en la nube** - Los datos se guardan solo localmente
3. **Sin exportación de checklists** - No se incluyen en PDF/JSON (futuro)
4. **Sin compartir estado** - Cada navegador/dispositivo tiene su propio estado

---

## FUTURAS MEJORAS

- [ ] Agregar más controles (actualizar a los 93)
- [ ] Permitir editar/personalizar tareas
- [ ] Incluir estado de checklists en exportación PDF
- [ ] Generar reporte de completitud de checklists
- [ ] Sincronización en la nube (con backend)
- [ ] Exportar checklist completado como evidencia
- [ ] Historial de cuándo se marcó cada tarea

---

## TROUBLESHOOTING

### Los checklists no aparecen
- Verifica que el control esté en `CONTROL_CHECKLISTS`
- Abre la consola (F12) y ejecuta: `getControlChecklist("A.5.1")`
- Debe retornar un objeto, no `null`

### El progreso no se guarda
- Verifica que localStorage esté habilitado
- En consola: `localStorage.getItem('cooperativa-iso27001-checklists-v1')`
- Debe mostrar JSON con el estado

### Checklists se borran al cerrar navegador
- Es comportamiento normal de localStorage en modo privado
- En modo privado, localStorage se limpia al cerrar
- Usa modo normal del navegador

---

## TECHNICAL NOTES

### Archivo: `componentes/checklists.js`
- **Líneas:** ~350
- **Funciones:** 7 públicas + 2 internas
- **Dependencias:** localStorage, DOM standard
- **Peso:** ~8 KB

### Integración
- Cargado en `index.html` ANTES que `forms.js`
- Interfaz renderizada en `#checklistContainer` (nuevo elemento)
- Se dispara en `openControl()` y `closeControl()`

### Almacenamiento
- Clave: `cooperativa-iso27001-checklists-v1`
- Formato: JSON plano
- Tamaño típico: 500 bytes por control completado

---

## VERSIÓN

**Checklists System v1.0**
- Lanzado: Diciembre 2024
- Autor: Desarrollo SGSI
- Licencia: Uso interno
