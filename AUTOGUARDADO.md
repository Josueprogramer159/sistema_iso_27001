# 💾 Sistema de Autoguardado Temporal

## ¿Qué hace?

El sistema de autoguardado temporal **previene la pérdida de datos** cuando el usuario está completando un formulario de control ISO 27001. Los datos se guardan automáticamente en segundo plano, incluso si no presionas el botón "Guardar formato".

## Características principales

### 🔄 Autoguardado inteligente
- **Cada 3 segundos** después de que dejas de escribir
- **Cada 30 segundos** como respaldo automático
- **Antes de recargar** la página (F5, Ctrl+R, Ctrl+Shift+R)
- **Antes de cerrar** la pestaña o navegador

### 📝 Recuperación automática
Cuando abres un formulario, el sistema:
1. Busca si existe un borrador temporal
2. Compara la fecha del borrador con el último guardado oficial
3. Si el borrador es más reciente, **lo carga automáticamente**
4. Muestra un indicador: "⚠️ Borrador recuperado automáticamente"

### 🧹 Limpieza inteligente
- El borrador temporal se **elimina automáticamente** cuando guardas el formulario oficialmente
- Solo mantiene el borrador del último control editado
- No interfiere con tus datos guardados permanentemente

## ¿Cómo funciona?

### Para el usuario (transparente)
1. **Abres** un formulario de control
2. **Escribes** tus datos normalmente
3. El sistema **guarda automáticamente** en segundo plano cada 3 segundos
4. Si recargas la página **accidentalmente**, tus datos están a salvo
5. Al volver a abrir el formulario, **recupera automáticamente** lo que escribiste
6. Cuando presionas **"Guardar formato"**, el borrador temporal se elimina

### Indicadores visuales

| Mensaje | Significado |
|---------|-------------|
| `Formato vacío` | No hay datos guardados ni borrador |
| `Guardado: [fecha]` | Datos guardados oficialmente |
| `⚠️ Borrador recuperado automáticamente` | Se recuperó un borrador más reciente que el último guardado |
| `⚠️ Cambios sin guardar · Autoguardando...` | Se están guardando cambios temporalmente |

## Almacenamiento

### LocalStorage keys:
- `cooperativa-iso27001-formats-v1`: Datos oficiales guardados
- `cooperativa-iso27001-temp-draft`: Borrador temporal (solo el último control editado)

### Estructura del borrador temporal:
```json
{
  "code": "A.5.1",
  "timestamp": "2024-12-06T20:30:45.123Z",
  "data": {
    "cooperative": "Cooperativa Segura",
    "owner": "Juan Pérez",
    ...
  }
}
```

## Casos de uso

### ✅ Protege contra:
- Recarga accidental de página (F5, Ctrl+R)
- Cierre accidental de pestaña
- Cierre del navegador sin guardar
- Pérdida de conexión
- Fallos del navegador
- Navegación accidental fuera de la página

### ❌ NO protege contra:
- Borrado manual de datos del navegador (Ctrl+Shift+Del)
- Modo incógnito (los datos se pierden al cerrar)
- Cambio de navegador o dispositivo
- Limpieza automática del navegador

## Recomendaciones

1. **Guarda oficialmente** presionando "Guardar formato" cuando termines
2. El autoguardado es un **respaldo**, no reemplaza el guardado oficial
3. Para máxima seguridad, **exporta a PDF** tus controles completados
4. El borrador temporal se sobrescribe cada vez que editas un nuevo control

## Implementación técnica

### Funciones principales:
- `saveTempDraft()`: Guarda el borrador actual
- `loadTempDraft(code)`: Carga borrador si existe y es más reciente
- `clearTempDraft()`: Elimina el borrador temporal
- `scheduleAutoSave()`: Programa autoguardado con debounce de 3s
- `setupAutoSave()`: Configura listeners en inputs del formulario

### Eventos monitoreados:
- `input`: Detecta cambios en campos del formulario
- `change`: Detecta cambios en selects
- `beforeunload`: Se ejecuta antes de recargar/cerrar la página
- `setInterval`: Guardado periódico cada 30 segundos

## Logs de desarrollo

Para ver la actividad del autoguardado en la consola:
```javascript
// Verás mensajes como:
💾 Autoguardado temporal: A.5.1
```

Abre la consola del navegador (F12) para ver estos logs durante el desarrollo.

---

**Versión**: 1.0  
**Fecha**: 6 de diciembre de 2024  
**Autor**: Sistema SGSI ISO/IEC 27001:2022
