# 📥 Guía: Importación en Bulk (CSV)

## Descripción

La función **Bulk Import** permite importar múltiples registros de controles desde un archivo CSV de una sola vez, en lugar de diligenciar formularios uno a uno.

Perfecto para:
- Cargar datos iniciales de auditorías previas
- Importar información de documentación existente
- Consolidar datos de múltiples fuentes

---

## Ubicación del Botón

En la **barra superior** (topbar), junto a "Continuar pendiente", verás un botón:

```
📥 Importar CSV
```

Al hacer clic, se abre un modal para seleccionar tu archivo.

---

## Formato del CSV

### Encabezados Esperados

La primera fila **debe ser un encabezado**. Los nombres de columnas se normalizan automáticamente (sin importar mayúsculas o caracteres especiales).

Columnas reconocidas:

| Campo | Alias Válidos |
|-------|---|
| **Empresa** | Cooperative, Cooperativa, Nombre |
| **Responsable** | Owner, Propietario |
| **Aplicabilidad** | Aplica, Applicability |
| **Estado** | Status, Estado Implementación |
| **Fecha** | Date, Fecha Evaluación |
| **Evaluador** | Reviewer, Evaluado Por |
| **Proceso/Sistema** | Scope, Proceso, Sistema |
| **Justificación** | Justification, Justificación |
| **Riesgo** | Risk, Riesgos |
| **Implementación** | Implementation, Medidas |
| **Evidencias** | Evidence, Evidencia |
| **Hallazgos** | Findings, Hallazgo |
| **Mejora** | Improvement, Acción |
| **Responsable Acción** | ActionOwner |
| **Fecha Objetivo** | Deadline, Fecha Límite |
| **Verificación** | Verification, Verificación |

### Valores Especiales

**Aplicabilidad:**
- `Por evaluar` (por defecto)
- `Aplica`
- `No aplica`

**Estado:**
- `Sin evaluar` (por defecto)
- `Pendiente`
- `En proceso`
- `Implementado`
- `Verificado`
- `No aplica`

### Validación Automática

Se validan durante la importación:
- **Empresa y Responsable:** mínimo 3 caracteres
- **Descripciones (implementación, evidencias, etc.):** mínimo 20 caracteres
- **Fechas:** formato DD/MM/YYYY o YYYY-MM-DD

Los registros que **cumplan todas las validaciones** se importan exitosamente.
Los que **fallen** se reportan al final con los errores específicos.

---

## Ejemplo de Archivo CSV

Ver: `EJEMPLO_BULK_IMPORT.csv`

```csv
Empresa,Responsable,Aplicabilidad,Estado,Implementación,Evidencias
"Cooperativa Segura SA","Juan González","Aplica","En proceso","Se estableció política de seguridad...",Documento de política firmado..."
"Cooperativa Segura SA","María López","Aplica","Verificado","Se asignaron roles de seguridad...",Matriz RACI aprobada por directiva..."
```

**Notas:**
- Usa comillas para contenido con comas
- Las descripciones pueden ser largas (máximo una fila del CSV)
- Los campos vacíos se dejan en su valor por defecto

---

## Paso a Paso

### 1️⃣ Preparar el CSV

Abre Excel, Google Sheets o LibreOffice Calc y crea tu tabla:

| Empresa | Responsable | Aplicabilidad | Estado | Implementación | Evidencias |
|---------|-----------|---|---|---|---|
| Coop A | Juan | Aplica | Pendiente | Descripción 1... | Referencia 1... |
| Coop A | María | Aplica | En proceso | Descripción 2... | Referencia 2... |

Guarda como **CSV** (Archivo > Descargar > CSV).

### 2️⃣ Abrir Importador

En el sistema, haz clic en **📥 Importar CSV**.

Se abrirá un modal con:
- Área de carga de archivo (arrastra o haz clic)
- Vista previa (primeras 5 filas)

### 3️⃣ Seleccionar Archivo

Haz clic en la zona punteada o arrastra tu CSV.

Aparecerá una **vista previa** de los primeros registros.

### 4️⃣ Validar

Revisa los datos en la preview:
- ¿Son los datos correctos?
- ¿Se ven todas las columnas?

Si algo no se ve bien, **Cancelar**, ajusta el CSV y reintenta.

### 5️⃣ Importar

Haz clic en **Importar** (botón verde).

El sistema:
1. Valida cada fila contra las reglas de formato
2. Importa los registros válidos a `localStorage`
3. Muestra un **reporte de resultados**

### 6️⃣ Ver Resultados

Aparecerá un modal con:
- ✅ **Registros importados:** N registros válidos
- ❌ **Registros con error:** M registros con problemas (se muestran los errores)

Haz clic en **Listo** para cerrar.

---

## Reporte Final

Después de importar, verás un **toast de éxito** (esquina inferior) que confirma:

```
✓ 15 registros importados exitosamente
```

El sistema también **actualiza automáticamente**:
- El **listado de controles** (reflejando nuevos registros)
- Los **KPIs** (cantidad de guardados, borradores, etc.)
- **búsqueda** (puedes filtrar por empresa importada)

---

## Notas Técnicas

### Almacenamiento

Los registros se guardan en **localStorage** con la clave:
```
cooperativa-iso27001-formats-v1
```

Cada registro importado recibe:
- ID único (combinación de timestamp + aleatorio)
- Timestamp de importación (`importedAt`)
- Referencia al control (ej: A.5.1)

### Límites

- **Máximo por importación:** No hay límite técnico (depende de tamaño del CSV)
- **Tamaño localStorage:** ~5-10 MB en navegadores modernos
- Estima: ~10,000 registros medianos por dispositivo

### Flexibilidad de Columnas

El sistema es **flexible**:
- Si tu CSV tiene columnas no reconocidas, se ignoran
- Si faltan columnas, se dejan campos por defecto
- El orden de las columnas **no importa**

---

## Casos de Uso

### 📋 Cargar auditoría previa
```
Tienes una auditoría en Excel de 2023.
→ Exporta como CSV → Importa → Actualiza estados a "Verificado"
```

### 🔄 Consolidar datos de múltiples equipos
```
3 personas completaron auditorías por separado.
→ Combina los CSVs → Importa una sola vez
```

### 📊 Preparar datos de demostración
```
Necesitas demo con 50 registros para cliente.
→ Usa EJEMPLO_BULK_IMPORT.csv como base → Ajusta → Importa
```

---

## Troubleshooting

### "Archivo vacío"
✗ El CSV no tiene datos o solo tiene encabezados.
✓ Abre el CSV, verifica que haya filas de datos.

### "Registros con error" (muchos fallos)
✗ Las columnas no coinciden con los alias esperados.
✓ Revisa el nombre de tus columnas contra la tabla de **Encabezados Esperados**.

### "Falta nombre de empresa"
✗ La columna de empresa está vacía o muy corta.
✓ Rellena "Empresa" con al menos 3 caracteres.

### "Falta descripción" (en Implementación, Evidencias, etc.)
✗ Las descripciones tienen menos de 20 caracteres.
✓ Amplía los textos a 20+ caracteres.

### No aparecen los registros después de importar
✗ Puede haber error en localStorage.
✓ Abre DevTools (F12) → Application → LocalStorage → Verifica la clave.

---

## Próximas Mejoras

Planeadas para futuras versiones:

- 🎯 Validación más específica por control (ej: campos obligatorios por pillar)
- 📈 Importación con archivo de mapeo (CSV + template JSON)
- 🔄 Sincronización con hojas de Google
- 📉 Exportar → Modificar → Re-importar (actualizar masivamente)

---

## Contacto / Soporte

Si encuentras un error:
1. Revisa este documento
2. Intenta con `EJEMPLO_BULK_IMPORT.csv` (si funciona, es problema del formato)
3. Abre DevTools (F12) → Console y busca mensajes de error rojo
