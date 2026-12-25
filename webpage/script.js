let items = [];
let editingIndex = null;
let editValue = "";

const addForm = document.getElementById("addForm");
const itemInput = document.getElementById("itemInput");
const itemList = document.getElementById("itemList");
const emptyMessage = document.getElementById("emptyMessage");
const intro = document.getElementById("intro");
const itemCount = document.getElementById("itemCount");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const todayLabel = document.getElementById("todayLabel");
const toast = document.getElementById("toast");

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) showToast("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
  return response;
}

function hideIntro() {
  if (intro.classList.contains("is-hidden")) return;
  intro.classList.add("is-hidden");
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  hideIntro();
} else {
  setTimeout(hideIntro, 1600);
  intro.addEventListener("click", hideIntro);
}

todayLabel.textContent = new Date().toLocaleDateString("th-TH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

async function saveEdit(index) {
  const title = editValue.trim();
  if (!title) return;
  await request(`/api/items/${items[index].id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  editingIndex = null;
  await loadItems();
}

function render() {
  itemList.replaceChildren();
  emptyMessage.hidden = items.length > 0;

  const doneCount = items.filter((item) => item.done).length;
  itemCount.textContent = `${items.length} รายการ`;
  progressText.textContent = `${doneCount} / ${items.length}`;
  progressFill.style.width = items.length ? `${(doneCount / items.length) * 100}%` : "0%";

  items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = item.done ? "item is-done" : "item";

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.addEventListener("change", async () => {
      await request(`/api/items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: checkbox.checked }),
      });
      await loadItems();
    });

    if (editingIndex === index) {
      const input = document.createElement("input");
      input.className = "edit-input";
      input.type = "text";
      input.value = editValue;
      input.setAttribute("aria-label", "แก้ไขชื่อการบ้าน");
      input.addEventListener("input", () => {
        editValue = input.value;
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") saveEdit(index);
        if (event.key === "Escape") {
          editingIndex = null;
          render();
        }
      });
      label.append(checkbox, input);
      input.focus();
      input.select();
    } else {
      const text = document.createElement("span");
      text.textContent = item.title;
      label.append(checkbox, text);
    }

    const actions = document.createElement("div");
    actions.className = "item-actions";

    if (editingIndex === index) {
      const save = document.createElement("button");
      save.type = "button";
      save.className = "btn-save";
      save.textContent = "บันทึก";
      save.addEventListener("click", () => saveEdit(index));

      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = "ยกเลิก";
      cancel.addEventListener("click", () => {
        editingIndex = null;
        render();
      });
      actions.append(save, cancel);
    } else {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "แก้ไข";
      edit.addEventListener("click", () => {
        editingIndex = index;
        editValue = item.title;
        render();
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn-delete";
      remove.textContent = "ลบ";
      remove.addEventListener("click", async () => {
        await request(`/api/items/${item.id}`, { method: "DELETE" });
        editingIndex = null;
        await loadItems();
      });
      actions.append(edit, remove);
    }

    li.append(label, actions);
    itemList.append(li);
  });
}

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = itemInput.value.trim();
  if (!title) return;
  await request("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  itemInput.value = "";
  await loadItems();
  itemList.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  itemInput.focus({ preventScroll: true });
});

async function loadItems() {
  const response = await request("/api/items");
  items = await response.json();
  render();
}
loadItems();

const cosmos = document.getElementById("cosmos");
const ctx = cosmos.getContext("2d");
const backdrop = document.createElement("canvas");
const backCtx = backdrop.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let twinkles = [];
let particles = [];
let shooters = [];
let flashes = [];
let nextShooterAt = 0;
let nextFlashAt = 0;
let pointerX = 0.5;
let pointerY = 0.5;
let smoothX = 0.5;
let smoothY = 0.5;
let rafId = 0;

function random(min, max) {
  return min + Math.random() * (max - min);
}

function renderBackdrop() {
  backCtx.fillStyle = "#03040A";
  backCtx.fillRect(0, 0, width, height);

  const sky = backCtx.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.42, Math.max(width, height) * 0.78);
  sky.addColorStop(0, "rgba(8, 13, 28, 0.95)");
  sky.addColorStop(0.55, "rgba(4, 6, 15, 0.9)");
  sky.addColorStop(1, "#03040A");
  backCtx.fillStyle = sky;
  backCtx.fillRect(0, 0, width, height);

  backCtx.save();
  backCtx.translate(width * 0.5, height * 0.46);
  backCtx.rotate(-0.45);

  const bandLength = Math.hypot(width, height) * 1.35;
  const bandWidth = Math.min(height * 0.44, width * 0.46);
  const nebulaColors = ["109,74,255", "65,105,225", "167,139,250", "245,247,255"];

  for (let i = 0; i < 75; i++) {
    const x = random(-bandLength / 2, bandLength / 2);
    const y = random(-bandWidth / 2, bandWidth / 2) * random(0.45, 1);
    const radius = random(60, 220);
    const color = nebulaColors[Math.floor(Math.random() * nebulaColors.length)];
    const alpha = color === "245,247,255" ? random(0.015, 0.035) : random(0.03, 0.085);
    const glow = backCtx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(${color}, ${alpha})`);
    glow.addColorStop(0.6, `rgba(${color}, ${alpha * 0.35})`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    backCtx.fillStyle = glow;
    backCtx.beginPath();
    backCtx.arc(x, y, radius, 0, Math.PI * 2);
    backCtx.fill();
  }

  const core = backCtx.createRadialGradient(0, 0, 0, 0, 0, bandLength * 0.28);
  core.addColorStop(0, "rgba(245, 247, 255, 0.11)");
  core.addColorStop(0.35, "rgba(167, 139, 250, 0.07)");
  core.addColorStop(1, "rgba(0, 0, 0, 0)");
  backCtx.fillStyle = core;
  backCtx.fillRect(-bandLength / 2, -bandWidth, bandLength, bandWidth * 2);

  const dustStars = Math.min(4200, Math.round((width * height) / 380));
  for (let i = 0; i < dustStars; i++) {
    const x = random(-bandLength / 2, bandLength / 2);
    const t = (Math.random() + Math.random() + Math.random()) / 3 - 0.5;
    const y = t * bandWidth * 1.45;
    const size = Math.random() < 0.9 ? random(0.35, 0.9) : random(0.9, 1.6);
    const alpha = random(0.15, 0.85) * (1 - Math.abs(t));
    const tint = Math.random();
    backCtx.fillStyle = tint < 0.2
      ? `rgba(167, 139, 250, ${alpha})`
      : tint < 0.35 ? `rgba(96, 165, 250, ${alpha})` : `rgba(245, 247, 255, ${alpha})`;
    backCtx.fillRect(x, y, size, size);
  }

  for (let i = 0; i < 45; i++) {
    const x = random(-bandLength / 2, bandLength / 2);
    const y = random(-bandWidth * 0.09, bandWidth * 0.09);
    const radius = random(30, 110);
    const lane = backCtx.createRadialGradient(x, y, 0, x, y, radius);
    lane.addColorStop(0, "rgba(3, 4, 10, 0.85)");
    lane.addColorStop(0.6, "rgba(3, 4, 10, 0.45)");
    lane.addColorStop(1, "rgba(3, 4, 10, 0)");
    backCtx.fillStyle = lane;
    backCtx.beginPath();
    backCtx.arc(x, y, radius, 0, Math.PI * 2);
    backCtx.fill();
  }
  backCtx.restore();

  const skyStars = Math.min(1400, Math.round((width * height) / 1100));
  for (let i = 0; i < skyStars; i++) {
    const x = random(0, width);
    const y = random(0, height);
    const size = Math.random() < 0.85 ? random(0.4, 1) : random(1, 1.8);
    backCtx.fillStyle = `rgba(245, 247, 255, ${random(0.12, 0.65)})`;
    backCtx.fillRect(x, y, size, size);
  }
}

function buildDynamicLayers() {
  twinkles = Array.from({ length: 140 }, () => ({
    x: random(0, width),
    y: random(0, height),
    size: random(0.8, 2.1),
    phase: random(0, Math.PI * 2),
    speed: random(0.6, 2.2),
    tint: Math.random() < 0.25 ? "167,139,250" : "245,247,255",
  }));
  particles = Array.from({ length: width < 700 ? 24 : 42 }, () => ({
    x: random(0, width),
    y: random(0, height),
    size: random(0.6, 1.8),
    vx: random(-0.08, 0.08),
    vy: random(-0.14, -0.02),
    alpha: random(0.15, 0.5),
  }));
}

function resizeCosmos() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  for (const canvas of [cosmos, backdrop]) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderBackdrop();
  buildDynamicLayers();
}

function drawBlackHole(time, ox, oy) {
  const mobile = width < 700;
  const cx = width * (mobile ? 0.86 : 0.92) - ox * 0.3;
  const cy = height * (mobile ? 0.12 : 0.2) - oy * 0.3;
  const radius = mobile ? Math.min(width * 0.1, 48) : Math.min(width * 0.068, 92);

  ctx.save();
  ctx.translate(cx, cy);

  const halo = ctx.createRadialGradient(0, 0, radius * 0.8, 0, 0, radius * 3.2);
  halo.addColorStop(0, "rgba(109, 74, 255, 0.24)");
  halo.addColorStop(0.4, "rgba(65, 105, 225, 0.12)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(-0.32);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    const rx = radius * (1.35 + k * 1.55);
    const ry = rx * 0.26;
    const alpha = 0.13 - k * 0.09;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(167, 139, 250, ${alpha})` : `rgba(65, 105, 225, ${alpha})`;
    ctx.lineWidth = radius * (0.14 - k * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(167, 139, 250, 0.34)";
  ctx.lineWidth = radius * 0.09;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.2, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.strokeStyle = "rgba(65, 105, 225, 0.24)";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.2, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();

  const horizon = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
  horizon.addColorStop(0, "#000000");
  horizon.addColorStop(0.82, "#03040A");
  horizon.addColorStop(1, "rgba(3, 4, 10, 0.96)");
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = horizon;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(-0.32);
  ctx.globalCompositeOperation = "lighter";
  const spin = time * 0.00028;
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    const rx = radius * (1.35 + k * 1.55);
    const ry = rx * 0.26;
    const alpha = 0.13 - k * 0.09;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(167, 139, 250, ${alpha})` : `rgba(65, 105, 225, ${alpha})`;
    ctx.lineWidth = radius * (0.14 - k * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const start = spin + i * (Math.PI * 2 / 5);
    const rx = radius * (1.5 + (i % 3) * 0.45);
    const ry = rx * 0.26;
    ctx.strokeStyle = i === 0 ? "rgba(245, 247, 255, 0.55)" : "rgba(167, 139, 250, 0.32)";
    ctx.lineWidth = radius * 0.06;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, start, start + 1.1);
    ctx.stroke();
  }
  ctx.restore();

  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(245, 247, 255, 0.55)";
  ctx.lineWidth = Math.max(1, radius * 0.035);
  ctx.shadowColor = "rgba(167, 139, 250, 0.8)";
  ctx.shadowBlur = radius * 0.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function spawnShooter() {
  const fromLeft = Math.random() < 0.7;
  shooters.push({
    x: fromLeft ? random(-width * 0.1, width * 0.7) : random(width * 0.3, width * 1.1),
    y: random(-height * 0.15, height * 0.45),
    vx: (fromLeft ? 1 : -1) * random(7, 13),
    vy: random(3.5, 7),
    length: random(70, 180),
    alpha: random(0.45, 1),
    life: 0,
    maxLife: random(45, 85),
  });
}

function drawShooters(time) {
  if (time > nextShooterAt) {
    spawnShooter();
    if (Math.random() < 0.22) spawnShooter();
    nextShooterAt = time + random(3500, 8500);
  }
  shooters = shooters.filter((s) => s.life < s.maxLife && s.x < width + 200 && s.y < height + 200 && s.x > -300);
  for (const s of shooters) {
    s.x += s.vx;
    s.y += s.vy;
    s.life++;
    const fade = Math.min(1, s.life / 8) * Math.min(1, (s.maxLife - s.life) / 18);
    const speed = Math.hypot(s.vx, s.vy);
    const tailX = s.x - (s.vx / speed) * s.length;
    const tailY = s.y - (s.vy / speed) * s.length;
    const trail = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
    trail.addColorStop(0, "rgba(109, 74, 255, 0)");
    trail.addColorStop(0.5, `rgba(167, 139, 250, ${s.alpha * 0.35 * fade})`);
    trail.addColorStop(1, `rgba(245, 247, 255, ${s.alpha * fade})`);
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
    ctx.fillStyle = `rgba(245, 247, 255, ${s.alpha * fade})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFlashes(time) {
  if (time > nextFlashAt) {
    flashes.push({ x: random(0, width), y: random(0, height), born: time, radius: random(18, 45) });
    nextFlashAt = time + random(7000, 15000);
  }
  flashes = flashes.filter((f) => time - f.born < 700);
  for (const f of flashes) {
    const alpha = (1 - (time - f.born) / 700) * 0.5;
    const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
    glow.addColorStop(0, `rgba(245, 247, 255, ${alpha})`);
    glow.addColorStop(0.4, `rgba(167, 139, 250, ${alpha * 0.4})`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function frame(time) {
  rafId = 0;
  ctx.fillStyle = "#03040A";
  ctx.fillRect(0, 0, width, height);

  smoothX += (pointerX - smoothX) * 0.03;
  smoothY += (pointerY - smoothY) * 0.03;
  const px = (smoothX - 0.5) * 14;
  const py = (smoothY - 0.5) * 10 + Math.min(window.scrollY, 500) * 0.025;

  ctx.drawImage(backdrop, -px, -py, width, height);

  for (const star of twinkles) {
    const alpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(time * 0.001 * star.speed + star.phase));
    ctx.fillStyle = `rgba(${star.tint}, ${alpha})`;
    ctx.fillRect(star.x - px * 1.4, star.y - py * 1.4, star.size, star.size);
  }

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -10) { p.y = height + 10; p.x = random(0, width); }
    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;
    const x = p.x - px * 0.6;
    const y = p.y - py * 0.6;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, p.size * 4);
    glow.addColorStop(0, `rgba(167, 139, 250, ${p.alpha})`);
    glow.addColorStop(1, "rgba(167, 139, 250, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, p.size * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFlashes(time);
  drawBlackHole(time, px, py);
  drawShooters(time);

  if (!reduceMotion && !document.hidden) rafId = requestAnimationFrame(frame);
}

resizeCosmos();
nextShooterAt = performance.now() + 2500;
nextFlashAt = performance.now() + 6000;
frame(performance.now());

window.addEventListener("resize", resizeCosmos);
window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX / width;
  pointerY = event.clientY / height;
}, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !reduceMotion && !rafId) rafId = requestAnimationFrame(frame);
});

