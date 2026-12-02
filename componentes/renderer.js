// renderer.js | Cooperativa Segura - Grupo 1
function V(x, y, z) {
  return { x, y, z };
}
function add(a, b) {
  return V(a.x + b.x, a.y + b.y, a.z + b.z);
}
function sub(a, b) {
  return V(a.x - b.x, a.y - b.y, a.z - b.z);
}
function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}
function cross(a, b) {
  return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}
function unit(a) {
  const d = Math.hypot(a.x, a.y, a.z) || 1;
  return V(a.x / d, a.y / d, a.z / d);
}
let eye, right, up, forward, focal;
function camera() {
  const elev = userPitch;
  const distance = camDistance * userZoom;
  eye = V(
    targetX + Math.sin(orbit) * distance,
    2.35 + elev * distance,
    Math.cos(orbit) * distance,
  );
  const aim = V(targetX, 2.15, 0);
  forward = unit(sub(aim, eye));
  right = unit(cross(forward, V(0, 1, 0)));
  up = unit(cross(right, forward));
  focal = Math.min(W * 0.95, H * 1.25);
}
function project(p) {
  const v = sub(p, eye),
    z = dot(v, forward);
  if (z <= 0.1) return null;
  const k = focal / z;
  return {
    x: W * (mode === "focus" && W > 800 ? 0.35 : 0.5) + dot(v, right) * k,
    y: H * 0.54 - dot(v, up) * k,
    z,
    k,
  };
}
function polygon(points, fill, stroke, line = 1) {
  const q = points.map(project);
  if (q.some((p) => !p)) return;
  ctx.beginPath();
  q.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
}
function line3(a, b, color, width = 1) {
  const p = project(a),
    q = project(b);
  if (!p || !q) return;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(q.x, q.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function boxFaces(cx, cy, cz, w, h, d, angle = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    pts = [];
  for (let yi of [-1, 1])
    for (let zi of [-1, 1])
      for (let xi of [-1, 1]) {
        let x = (xi * w) / 2,
          z = (zi * d) / 2;
        pts.push(V(cx + x * c - z * s, cy + (yi * h) / 2, cz + x * s + z * c));
      }
  const faceIdx = [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 3, 7, 5],
  ];
  return faceIdx.map((ids, k) => ({
    pts: ids.map((i) => pts[i]),
    k,
    depth:
      ids.reduce(
        (v, i) =>
          v + Math.hypot(pts[i].x - eye.x, pts[i].y - eye.y, pts[i].z - eye.z),
        0,
      ) / 4,
  }));
}
function drawGrid() {
  const grad = ctx.createRadialGradient(
    W / 2,
    H * 0.53,
    10,
    W / 2,
    H * 0.53,
    Math.max(W, H) * 0.62,
  );
  grad.addColorStop(0, "#20465a33");
  grad.addColorStop(1, "#020a1100");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (let z = -10; z <= 10; z += 1) {
    line3(V(-13, 0, z), V(13, 0, z), "#5a9db01a");
  }
  for (let x = -13; x <= 13; x += 1) {
    line3(V(x, 0, -10), V(x, 0, 10), "#5a9db01a");
  }
  const pts = [];
  for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.1)
    pts.push(V(Math.cos(a) * 5.3, 0.025, Math.sin(a) * 4.3));
  for (let i = 1; i < pts.length; i++)
    line3(pts[i - 1], pts[i], "#75e2d850", 1.1);
}
function drawBuilding() {
  const shellAlpha =
    mode === "intro"
      ? Math.max(0.17, 1 - (performance.now() - start - 2200) / 2300)
      : 0.14;
  const faces = boxFaces(0, 2.55, 0, 8.65, 5.1, 4.3);
  faces.sort((a, b) => b.depth - a.depth);
  for (const f of faces) {
    polygon(
      f.pts,
      `rgba(83,173,187,${(f.k === 3 ? 0.48 : 0.3) * shellAlpha})`,
      `rgba(129,223,228,${0.33 * shellAlpha})`,
      1.3,
    );
  }
  for (let x = -3.6; x <= 3.61; x += 1.2)
    for (let y = 1.0; y <= 4.4; y += 1.1) {
      const p = V(x, y, 2.16),
        q = V(x + 0.7, y, 2.16);
      line3(p, q, `rgba(137,224,226,${0.28 * shellAlpha})`, 2);
      line3(
        V(x, y - 0.23, 2.16),
        V(x, y + 0.22, 2.16),
        `rgba(137,224,226,${0.19 * shellAlpha})`,
        1,
      );
    }
  const sign = project(V(0, 0.75, 2.18));
  if (sign && mode === "intro") {
    ctx.save();
    ctx.globalAlpha = Math.min(1, shellAlpha);
    ctx.fillStyle = "#bce8e6";
    ctx.fillRect(sign.x - 76, sign.y - 10, 152, 25);
    ctx.fillStyle = "#123442";
    ctx.font = "900 12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("COOPERATIVA", sign.x, sign.y + 7);
    ctx.restore();
  }
}
function drawPillar(i, t) {
  const d = DATA[i],
    x = positionX(i),
    focused = active === i && mode === "focus";
  const angle = focused ? pillarRotation : 0;
  let faces = boxFaces(x, 2.15, 0, 1.45, 4.3, 1.8, angle);
  faces.sort((a, b) => b.depth - a.depth);
  const col = hexRgb(d.color),
    opacity =
      mode === "intro"
        ? Math.max(0, Math.min(1, (t - start - 2500) / 1800))
        : 0.95;
  ctx.save();
  ctx.globalAlpha =
    opacity * (active >= 0 && active !== i && mode === "focus" ? 0.28 : 1);
  for (const f of faces) {
    const light = f.k === 3 ? 1.05 : f.k === 1 ? 0.8 : 0.5;
    polygon(
      f.pts,
      `rgba(${Math.round(col[0] * light)},${Math.round(col[1] * light)},${Math.round(col[2] * light)},${f.k === 3 ? 0.17 : 0.13})`,
      `rgba(${col.join(",")},${focused ? 0.88 : 0.57})`,
      focused ? 2 : 1.4,
    );
  }
  for (let y = 0.55; y < 4.1; y += 0.58) {
    line3(
      V(x - 0.72, y, 0.92),
      V(x + 0.72, y, 0.92),
      `rgba(${col.join(",")},.35)`,
      1,
    );
  }
  const center = project(V(x, 2.35, 1.03));
  if (center) {
    ctx.fillStyle = d.color;
    ctx.font = `900 ${focused ? 22 : 17}px system-ui`;
    ctx.textAlign = "center";
    ctx.shadowColor = d.color;
    ctx.shadowBlur = focused ? 25 : 10;
    ctx.fillText("0" + (i + 1), center.x, center.y);
    ctx.shadowBlur = 0;
    const base = project(V(x, -0.16, 0));
    if (base) {
      ctx.fillStyle = "#e8f6f7";
      ctx.font = `800 ${focused ? 12 : 11}px system-ui`;
      ctx.fillText(d.short.toUpperCase(), base.x, base.y + 8);
      hotspots.push({
        i,
        x: center.x,
        y: center.y,
        radius: Math.max(36, center.k * 2.1),
      });
    }
  }
  ctx.restore();
}
function hexRgb(h) {
  return [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)].map((v) =>
    parseInt(v, 16),
  );
}
function tick(t) {
  const dt = Math.min(50, t - last);
  last = t;
  ctx.clearRect(0, 0, W, H);
  if (mode === "intro" && t - start > 4500) overview();
  if (mode === "transition" && transition) {
    const elapsed = t - transition.at;
    if (transition.stage === "out" && elapsed > 730) {
      transition.stage = "in";
      transition.at = t;
      desiredX = positionX(transition.to);
      desiredDistance = 5.8;
    } else if (transition.stage === "in" && elapsed > 900) {
      mode = "focus";
      const i = transition.to;
      transition = null;
      populate(i);
    }
  }
  if (autoRotate && !dragStart) {
    pillarRotation += dt * 0.00037;
    if (mode === "intro" || mode === "overview") orbit += dt * 0.00023;
    else if (mode === "focus") orbit += dt * 0.000035;
  }
  targetX += (desiredX - targetX) * Math.min(1, dt * 0.005);
  camDistance += (desiredDistance - camDistance) * Math.min(1, dt * 0.004);
  camera();
  drawGrid();
  hotspots = [];
  for (let i = 0; i < 4; i++) drawPillar(i, t);
  drawBuilding();
  drawAvatar(t, dt);
  if (mode === "focus") {
    const n = Math.min(3, 1 + Math.floor((t - focusAt) / 1800));
    document
      .querySelectorAll("#causeList li")
      .forEach((el, j) => el.classList.toggle("revealed", j < n));
  }
  requestAnimationFrame(tick);
}
