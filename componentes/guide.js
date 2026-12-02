// guide.js | Cooperativa Segura - Grupo 1
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let userPitch = 0.27,
  userZoom = 1,
  dragging = false,
  dragStart = null,
  suppressClick = false,
  autoRotate = !reducedMotion,
  avatarX = -4,
  avatarHit = null,
  avatarHover = false,
  guideStep = 0,
  pillarRotation = 0;
const guidePanel = document.getElementById("guidePanel"),
  guideMessage = document.getElementById("guideMessage");
function guideSay(text) {
  guideMessage.textContent = text;
  guidePanel.hidden = false;
}
function guideContext() {
  if (dialog.open && currentControl)
    return `${currentControl.code}: ${currentControl.example} Evidencia sugerida: ${currentControl.evidence}`;
  if (active < 0)
    return "Soy Nexo, tu guía de seguridad. Arrastra el edificio para observarlo desde otro ángulo; al soltar, el giro automático continúa. Elige una torre y te ayudaré a explorar sus controles.";
  const d = DATA[active],
    saved = d.controls.filter((c) => records[c.code]).length;
  return `${d.title}: ${d.controls.length} controles. ${d.desc} Tienes ${saved} fichas guardadas en este tema. Pulsa «Abrir pendiente» para trabajar en la siguiente ficha sin guardar.`;
}
function guideHelp() {
  guideStep = 0;
  guideSay(guideContext());
}
function updateGuide() {
  guideSay(guideContext());
  guideStep = 0;
}
function nextPending() {
  const theme = DATA[active < 0 ? 0 : active],
    pending = theme.controls.find((c) => !records[c.code]);
  if (!pending) {
    guideSay(
      "Ya guardaste todas las fichas de este tema. Revisa sus evidencias y resultados antes de considerar la implementación verificada.",
    );
    return;
  }
  if (active < 0) focus(0);
  openControl(pending.code);
}
function setAuto(value) {
  autoRotate = value;
  document.getElementById("autoBtn").textContent = value
    ? "Pausar giro"
    : "Reanudar giro";
  document
    .getElementById("autoBtn")
    .setAttribute("aria-pressed", String(value));
}
function resetCamera() {
  userPitch = 0.27;
  userZoom = 1;
  orbit = 0.25;
  setAuto(!reducedMotion);
}
document.getElementById("autoBtn").onclick = () => setAuto(!autoRotate);
document.getElementById("resetCameraBtn").onclick = resetCamera;
document.getElementById("guideHelp").onclick = guideHelp;
document.getElementById("guidePending").onclick = nextPending;
document.getElementById("guideHide").onclick = () => (guidePanel.hidden = true);
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  dragStart = { x: e.clientX, y: e.clientY, orbit, pitch: userPitch };
  dragging = false;
  suppressClick = false;
});
canvas.addEventListener("pointermove", (e) => {
  if (dragStart) {
    const dx = e.clientX - dragStart.x,
      dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) {
      dragging = true;
      suppressClick = true;
      orbit = dragStart.orbit - dx * 0.006;
      userPitch = Math.max(0.08, Math.min(0.85, dragStart.pitch + dy * 0.003));
      canvas.style.cursor = "grabbing";
    }
  } else {
    const r = canvas.getBoundingClientRect();
    avatarHover =
      avatarHit &&
      Math.hypot(
        e.clientX - r.left - avatarHit.x,
        e.clientY - r.top - avatarHit.y,
      ) < avatarHit.radius;
    canvas.style.cursor = avatarHover ? "pointer" : "grab";
  }
});
function releasePointer() {
  dragStart = null;
  dragging = false;
  canvas.style.cursor = "grab";
}
canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", () => {
  suppressClick = true;
  releasePointer();
});
canvas.addEventListener("lostpointercapture", releasePointer);
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    userZoom = Math.max(
      0.65,
      Math.min(1.5, userZoom * Math.exp(e.deltaY * 0.001)),
    );
  },
  { passive: false },
);
canvas.addEventListener("dblclick", resetCamera);
function avatarCube(x, y, z, w, h, d, color, angle = 0) {
  const faces = boxFaces(x, y, z, w, h, d, angle);
  faces.sort((a, b) => b.depth - a.depth);
  const rgb = hexRgb(color);
  for (const f of faces) {
    const k = f.k === 1 ? 1 : f.k === 3 ? 0.8 : 0.58;
    polygon(
      f.pts,
      `rgb(${rgb.map((c) => Math.round(c * k)).join(",")})`,
      "#94e6e766",
      0.8,
    );
  }
}
function drawAvatar(t, dt) {
  const target = active < 0 ? -4.3 : positionX(active) - 1.05;
  avatarX += (target - avatarX) * Math.min(1, dt * 0.003);
  const walking = Math.abs(target - avatarX) > 0.08,
    bob = reducedMotion ? 0 : Math.sin(t * 0.003) * 0.025,
    x = avatarX,
    z = 2.2,
    y = bob;
  const accent = active < 0 ? "#7ce5d6" : DATA[active].color;
  // A volumetric robot guide: feet, legs, torso, head, visor and a pointing arm.
  const step = walking && !reducedMotion ? Math.sin(t * 0.012) * 0.16 : 0;
  avatarCube(x - 0.15, 0.12, z + step, 0.23, 0.18, 0.36, "#244f66");
  avatarCube(x + 0.15, 0.12, z - step, 0.23, 0.18, 0.36, "#244f66");
  avatarCube(x - 0.15, 0.42 + y, z + step * 0.5, 0.16, 0.48, 0.19, "#5e9ab0");
  avatarCube(x + 0.15, 0.42 + y, z - step * 0.5, 0.16, 0.48, 0.19, "#5e9ab0");
  avatarCube(x, 0.96 + y, z, 0.65, 0.64, 0.38, "#39798f");
  avatarCube(x, 1.59 + y, z, 0.62, 0.47, 0.48, "#a4dce0");
  avatarCube(x, 1.61 + y, z + 0.25, 0.48, 0.19, 0.025, "#133446");
  for (const dx of [-0.14, 0.14])
    avatarCube(x + dx, 1.63 + y, z + 0.275, 0.075, 0.055, 0.025, accent);
  avatarCube(x, 1 + y, z + 0.205, 0.22, 0.16, 0.025, accent);
  avatarCube(x - 0.43, 0.98 + y, z, 0.15, 0.52, 0.19, "#6db4c6");
  const raise = active >= 0 || avatarHover;
  avatarCube(
    x + 0.45,
    raise ? 1.28 + y : 0.98 + y,
    z,
    0.18,
    raise ? 0.18 : 0.5,
    0.2,
    "#6db4c6",
  );
  if (raise) avatarCube(x + 0.63, 1.32 + y, z, 0.27, 0.12, 0.16, accent);
  const tag = project(V(x, 2.05 + y, z)),
    hit = project(V(x, 1 + y, z));
  if (hit)
    avatarHit = { x: hit.x, y: hit.y, radius: Math.max(24, hit.k * 0.85) };
  if (tag) {
    ctx.save();
    ctx.font = "800 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0a2534";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tag.x - 32, tag.y - 15, 64, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d4f7f2";
    ctx.fillText("NEXO", tag.x, tag.y);
    ctx.restore();
  }
}
const originalPopulate = populate;
populate = function (i) {
  originalPopulate(i);
  updateGuide();
};
const originalOpenControl = openControl;
openControl = function (code) {
  originalOpenControl(code);
  const help = document.getElementById("controlGuide");
  help.textContent =
    "Nexo: " +
    currentControl.example +
    " Reúne una evidencia verificable antes de marcar el control como verificado.";
  guideSay(guideContext());
};
const originalPersist = persist;
persist = function () {
  const ok = originalPersist();
  if (ok)
    guideSay(
      "Ficha guardada. " +
        (readForm().evidence.trim()
          ? "Revisa que la evidencia indicada permita comprobar el resultado."
          : "Añade una referencia de evidencia para respaldar esta evaluación."),
    );
  return ok;
};
setAuto(autoRotate);
guideHelp();
