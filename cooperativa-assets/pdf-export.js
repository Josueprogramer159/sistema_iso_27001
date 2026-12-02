// pdf-export.js | Cooperativa Segura - Grupo 1
function buildControlPdf(control, theme, values) {
  const pdf = new window.jspdf.jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });
  pdf.addFileToVFS("Coop-Regular.ttf", PDF_FONT_REGULAR);
  pdf.addFont("Coop-Regular.ttf", "Coop", "normal");
  pdf.addFileToVFS("Coop-Bold.ttf", PDF_FONT_BOLD);
  pdf.addFont("Coop-Bold.ttf", "Coop", "bold");
  const left = 20,
    width = 170,
    limit = 272,
    line = 5.2;
  let y = 0;
  const clean = (v) =>
    String(v ?? "")
      .normalize("NFC")
      .replace(/\t/g, "    ")
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  function header() {
    pdf.setFillColor(14, 47, 63);
    pdf.rect(0, 0, 210, 14, "F");
    pdf.setFont("Coop", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(255, 255, 255);
    pdf.text(
      values.demo === "yes"
        ? "SISTEMA SGSI | EJEMPLO FICTICIO"
        : "SISTEMA SGSI | FICHA DE CONTROL",
      left,
      9,
    );
    pdf.setFont("Coop", "normal");
    pdf.setTextColor(63, 85, 96);
    pdf.setFontSize(9);
    pdf.text(control.code + "  /  " + theme.title, left, 23);
    pdf.setDrawColor(172, 190, 198);
    pdf.line(left, 27, 190, 27);
    y = 35;
  }
  function newPage() {
    pdf.addPage();
    header();
  }
  function block(label, value, blankLines = 0) {
    const text = clean(value).trim(),
      hasText = Boolean(text);
    pdf.setFont("Coop", "normal");
    pdf.setFontSize(10.5);
    let lines = hasText
      ? pdf.splitTextToSize(text, width - 8)
      : ["Sin completar"];
    const estimated = 10 + Math.max(lines.length, blankLines) * line;
    if (estimated <= limit - 35 && y + estimated > limit) newPage();
    let offset = 0,
      continued = false;
    while (offset < lines.length) {
      if (y + 20 > limit) newPage();
      pdf.setFont("Coop", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(29, 84, 97);
      const heading = pdf.splitTextToSize(
        label + (continued ? " (continuación)" : ""),
        width - 8,
      );
      for (const h of heading) {
        pdf.text(h, left + 4, y + 4);
        y += 4.3;
      }
      y += 2;
      pdf.setFont("Coop", "normal");
      pdf.setFontSize(10.5);
      pdf.setTextColor(
        hasText ? 26 : 118,
        hasText ? 43 : 128,
        hasText ? 54 : 134,
      );
      const count = Math.max(1, Math.floor((limit - y - 4) / line));
      const chunk = lines.slice(offset, offset + count);
      for (const l of chunk) {
        pdf.text(l, left + 4, y + 4);
        y += line;
      }
      offset += chunk.length;
      if (!hasText) {
        pdf.setDrawColor(207, 217, 222);
        for (let i = 0; i < blankLines; i++) {
          y += line;
          pdf.line(left + 4, y + 1, 186, y + 1);
        }
      }
      y += 4;
      pdf.setDrawColor(212, 223, 228);
      pdf.line(left, y, 190, y);
      y += 5;
      if (offset < lines.length) {
        newPage();
        continued = true;
      }
    }
  }
  header();
  pdf.setFont("Coop", "bold");
  pdf.setFontSize(19);
  pdf.setTextColor(15, 48, 65);
  const title = pdf.splitTextToSize(clean(control.title), width);
  for (const row of title) {
    pdf.text(row, left, y + 5);
    y += 8.2;
  }
  pdf.setFont("Coop", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(88, 109, 120);
  pdf.text("ISO/IEC 27001:2022 - Anexo A | Formato individual", left, y + 5);
  y += 15;
  block("Código del control", clean(control.code));
  block("Tema / Pilar", clean(theme.title));
  block("Ejemplo orientativo para tu empresa", control.example);
  block("Evidencia sugerida", control.evidence);
  for (const [key, label, type] of FIELDS) {
    let value = values[key] || "";
    if (type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(value))
      value = value.split("-").reverse().join("/");
    block(label, value, type === "textarea" ? 2 : 0);
  }
  block(
    "Referencia y alcance",
    "Formato de elaboración propia. Ejemplos ilustrativos. La aplicabilidad debe justificarse según los riesgos de tu empresa. Referencias: ISO/IEC 27001:2022 e ISO/IEC 27002:2022.",
  );
  
  // Agregar sección de firmas
  if (y + 60 > limit) newPage();
  
  y += 10;
  pdf.setDrawColor(212, 223, 228);
  pdf.line(left, y, 190, y);
  y += 10;
  
  pdf.setFont("Coop", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(15, 48, 65);
  pdf.text("FIRMAS Y APROBACIONES", left, y);
  y += 12;
  
  const ownerName = clean(values.owner || "");
  const reviewerName = clean(values.reviewer || "");
  
  // Columna izquierda: Responsable de Control
  pdf.setFont("Coop", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(29, 84, 97);
  pdf.line(left, y + 25, left + 75, y + 25);
  pdf.text("Firma", left + 2, y + 30);
  pdf.setFont("Coop", "bold");
  pdf.setFontSize(10);
  pdf.text(ownerName || "(Sin especificar)", left + 2, y + 36);
  pdf.setFont("Coop", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(88, 109, 120);
  pdf.text("Responsable del Control", left + 2, y + 42);
  
  // Columna derecha: Evaluado por
  pdf.setFont("Coop", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(29, 84, 97);
  pdf.line(left + 95, y + 25, 190, y + 25);
  pdf.text("Firma", left + 97, y + 30);
  pdf.setFont("Coop", "bold");
  pdf.setFontSize(10);
  pdf.text(reviewerName || "(Sin especificar)", left + 97, y + 36);
  pdf.setFont("Coop", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(88, 109, 120);
  pdf.text("Evaluado por", left + 97, y + 42);
  
  const total = pdf.getNumberOfPages(),
    stamp = new Date().toLocaleString("es-EC");
  for (let page = 1; page <= total; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(169, 192, 201);
    pdf.line(left, 279, 190, 279);
    pdf.setFont("Coop", "normal");
    pdf.setTextColor(88, 109, 120);
    pdf.setFontSize(8);
    pdf.text(
      control.code +
        (values.demo === "yes" ? " | DEMOSTRACIÓN" : "") +
        " | Exportado: " +
        stamp,
      left,
      285,
    );
    pdf.text("Página " + page + " de " + total, 190, 285, { align: "right" });
  }
  pdf.setProperties({
    title: control.code + " - " + control.title,
    subject: "Ficha de control - " + theme.title,
    author: "Sistema SGSI",
    creator: "Sistema SGSI",
  });
  return pdf;
}
// END_PDF_BUILDER
function exportControlPdf() {
  const button = document.getElementById("exportControl");
  button.disabled = true;
  try {
    const pdf = buildControlPdf(currentControl, currentTheme, readForm());
    pdf.save("ficha-" + currentControl.code + ".pdf");
    showSuccess("✓ PDF exportado con toda la información", 3000);
    setText(
      "saveStatus",
      "✓ PDF exportado con toda la información",
    );
  } catch (e) {
    showError("⚠ No se pudo generar el PDF. Inténtalo de nuevo.", 4000);
    setText("saveStatus", "⚠ No se pudo generar el PDF. Inténtalo de nuevo.");
    console.error(e);
  } finally {
    button.disabled = false;
  }
}
document.getElementById("exportControl").textContent = "Exportar ficha en PDF";
document.getElementById("exportControl").onclick = exportControlPdf;
