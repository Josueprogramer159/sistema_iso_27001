# 📋 DEMO: Sistema de Checklists

## Vista del Formulario Abierto (A.5.1 - Políticas de Seguridad)

```
┌─────────────────────────────────────────────────────────────────┐
│ ✕                   A.5.1 · Formato individual                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ ┌─ PLAN DE IMPLEMENTACIÓN ──────────── 2/5 ────────────────────┐│
│ │ ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  40%             ││
│ │                                                               ││
│ │ ☑  Redactar política de seguridad                      ✓    ││
│ │ ☑  Obtener aprobación de la dirección                 ✓    ││
│ │ ☐  Comunicar a todo el personal                            ││
│ │ ☐  Recopilar reconocimiento de lectura                     ││
│ │ ☐  Programar revisión anual                                ││
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ EJEMPLO PARA TU EMPRESA ─────────────────────────────────────┐│
│ │ Aprobar y comunicar una política para proteger los datos...  ││
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ EVIDENCIA SUGERIDA ──────────────────────────────────────────┐│
│ │ Política firmada y registro de comunicación.                 ││
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
│ ┌─ FORMULARIO ──────────────────────────────────────────────────┐│
│ │ [resto del formulario...]                                   ││
│ └───────────────────────────────────────────────────────────────┘│
│                                                                   │
│                              Guardar formato                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Vista en Lista de Controles

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           LISTA DE CONTROLES                                  │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ CODE    CONTROL                      PILAR           PROGRESO      ESTADO    │
│                                                                               │
│ A.5.1   Políticas de seguridad       Organizacionales ████░░░  40%  Abrir   │
│ A.5.2   Roles y responsabilidades    Organizacionales ██████░  60%  Abrir   │
│ A.5.3   Separación de funciones      Organizacionales ░░░░░░░   0%  Abrir   │
│ A.5.4   Compromiso de la dirección   Organizacionales ████████ 100%  Compl. │
│ A.5.5   Relación con autoridades     Organizacionales ██████░░  70%  Abrir   │
│                                                                               │
│ ...                                                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Interacción

### 1. Usuario abre A.5.1

```javascript
// Click en botón "Políticas de seguridad"
openControl("A.5.1")

// Resultado:
// - Se abre el diálogo del formulario
// - Se renderiza el checklist en #checklistContainer
// - Se muestra: 2/5 (si ya completó 2 tareas antes)
```

### 2. Usuario marca "Redactar política"

```javascript
// Click en checkbox
toggleChecklistTask("A.5.1", "draft")

// Resultado:
// - Toggle local: checklistsData["A.5.1"]["draft"] = true
// - UI actualiza: checkbox ✓, task-icon aparece
// - localStorage se actualiza: "cooperativa-iso27001-checklists-v1"
// - Progreso cambia: 2/5 → 3/5 (60%)
// - Barra se anima
```

### 3. Usuario cierra formulario

```javascript
// Click en botón Cerrar
closeControl()

// Resultado:
// - resetChecklistContainer() limpia el div
// - Checklist desaparece de la vista
// - Datos permanecen guardados en localStorage
```

### 4. Usuario vuelve a abrir A.5.1

```javascript
// Click en "Políticas de seguridad" de nuevo
openControl("A.5.1")

// Resultado:
// - Checklist se renderiza nuevamente
// - Muestra el mismo estado: 3/5 (60%)
// - Las tareas que marcó siguen marcadas ✓
```

---

## Datos en localStorage

### Inicial (vacío)
```json
{
  "cooperativa-iso27001-checklists-v1": "{}"
}
```

### Después de completar algunas tareas
```json
{
  "cooperativa-iso27001-checklists-v1": {
    "A.5.1": {
      "draft": true,
      "approve": true,
      "communicate": false,
      "acknowledge": false,
      "review": false
    },
    "A.5.2": {
      "identify": true,
      "matrix": true,
      "designate": true,
      "approve": false,
      "communicate": false
    }
  }
}
```

---

## Progreso Visual

### Barra de Progreso Grande (en Formulario)

```
0%   - Vacío: ░░░░░░░░░░
25%  - 1/4:   ██░░░░░░░░
50%  - 2/4:   ████░░░░░░
75%  - 3/4:   ██████░░░░
100% - 4/4:   ██████████
```

### Mini-Barra (en Lista)

```
████░░░░  40%   (en 24px de alto)
```

---

## Casos de Uso

### Caso 1: Principiante en ISO 27001
Usuario abre A.5.1 y ve una lista clara de pasos:
1. Redactar política ✓
2. Obtener aprobación ✓
3. Comunicar (pendiente)
4. etc.

Le ayuda a no olvidar nada.

### Caso 2: Auditado por terceros
El auditor puede ver exactamente qué tareas completó el cliente:
- 60% completado = 3 de 5 pasos realizados
- Es evidencia del progreso

### Caso 3: Equipo multidisciplinario
Diferentes áreas pueden ver en qué están otros:
- RH ven que "Verificación de candidatos" está 80% done
- TI ven que "Continuidad" está 100% done

### Caso 4: Presentación a junta directiva
"Vea: implementamos 85% de los controles y cada uno tiene un plan claro de qué falta"

---

## Comparación: Con vs Sin Checklists

### SIN CHECKLISTS (Antes)
```
¿Estado del control A.5.1?
- "Guardado" ✓
- ¿Pero qué falta? ❓
- ¿Tiene evidencia? ❓
- ¿Está completo? ❓
```

### CON CHECKLISTS (Ahora)
```
¿Estado del control A.5.1?
- "Guardado" ✓
- 60% de tareas completadas
- Faltan: Comunicar, Recopilar reconocimiento, Revisar
- Próximo paso claro: "Comunicar a todo el personal"
```

---

## Beneficios para el Negocio

| Aspecto | Impacto |
|---------|---------|
| **Claridad** | El usuario sabe EXACTAMENTE qué hacer |
| **Seguimiento** | Visualiza progreso y motiva a terminar |
| **Auditoría** | Evidencia de paso a paso completado |
| **Equipo** | Mejor coordinación entre áreas |
| **Tiempo** | Reduce tiempo de ejecución |
| **Documentación** | Registra historial de actividades |

---

## Próximas Fases

### Fase 2: Expandir Checklists
- Agregar checklists para los 93 controles (actualmente 12)
- Permitir personalizar tareas
- Agregar estimación de tiempo por tarea

### Fase 3: Reportes
- "Reporte de Checklists Completados"
- Gráfico: % de completitud por control
- CSV exportable para auditoría

### Fase 4: Colaboración
- Asignar tareas a usuarios
- Histórico: "Quién completó qué y cuándo"
- Notificaciones de tareas asignadas

### Fase 5: Integración
- Incluir estado de checklists en PDF exportado
- Sincronizar con jira/asana (futuro con backend)
- API para sistemas externos

---

## Código Ejemplo: Personalizar Checklist

Si quieres agregar más controles rápidamente:

```javascript
// En checklists.js, agregar dentro de CONTROL_CHECKLISTS:

"A.5.7": {
  title: "Inteligencia de amenazas",
  tasks: [
    { id: "subscribe", text: "Suscribirse a fuentes de amenazas" },
    { id: "analyze", text: "Analizar reportes mensualmente" },
    { id: "identify", text: "Identificar amenazas relevantes" },
    { id: "communicate", text: "Comunicar a equipos relevantes" },
    { id: "respond", text: "Implementar controles mitigantes" },
  ],
},
```

Listo. Cuando abras A.5.7, automáticamente tendrá checklist.

---

## FAQ

**P: ¿Se guardan los checklists si borró localStorage?**
R: No. localStorage se borra = se pierde el estado del checklist. Por eso recomendamos la función de respaldo.

**P: ¿Se exportan los checklists al PDF?**
R: No, aún no. Es una futura mejora.

**P: ¿Puedo personalizar las tareas?**
R: Actualmente no desde UI. Debes editar `checklists.js` directamente.

**P: ¿Funciona offline?**
R: Sí completamente. Todo es en el navegador.

**P: ¿Hay límite de tareas por control?**
R: No, puedes agregar cuantas quieras. Pero UX es mejor con 5-7.

---

**¡Disfruta usando Checklists! 🎉**
