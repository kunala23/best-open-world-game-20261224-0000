// The explorer's instruments: minimap, task card, compass and big map.
import { WORLD, LANDMARKS, ROUTE, QUESTS, heightAt, landmarkById } from "./world-data.js";

let miniBase = null;
function bakeMini() {
  miniBase = document.createElement("canvas");
  miniBase.width = 320; miniBase.height = 240;
  const c = miniBase.getContext("2d");
  for (let y = 0; y < 60; y++) for (let x = 0; x < 80; x++) {
    const h = heightAt((x + 0.5) * 40, (y + 0.5) * 40);
    c.fillStyle = h < 0.3 ? "#1d84c4" : h < 0.36 ? "#eed9a4" : h < 0.6 ? "#62b95e" : h < 0.85 ? "#3e9455" : h < 1.02 ? "#8d8a7d" : "#f4f7f5";
    c.fillRect(x * 4, y * 4, 4, 4);
  }
}

function panel(c, x, y, w, h, r = 18) {
  c.fillStyle = "rgba(16,34,38,0.86)";
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  c.strokeStyle = "rgba(255,214,120,0.75)"; c.lineWidth = 2; c.stroke();
}
function wrap(c, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    if (c.measureText(line + word).width > maxW && line) { c.fillText(line, x, yy); line = ""; yy += lineH; }
    line += word + " ";
  }
  if (line) c.fillText(line.trim(), x, yy);
  return yy;
}

export function drawMinimap(c, x, y, w, state) {
  if (!miniBase) bakeMini();
  const h = w * 0.75, sx = w / WORLD.w, sy = h / WORLD.h;
  panel(c, x - 8, y - 34, w + 16, h + 46, 16);
  c.fillStyle = "#ffe9b8"; c.font = "bold 19px system-ui, sans-serif"; c.textAlign = "left";
  c.fillText("PETA LEMBAH ARUNIKA", x, y - 12);
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.clip();
  c.drawImage(miniBase, x, y, w, h);
  c.strokeStyle = "#ffb703"; c.lineWidth = 3.4; c.lineJoin = "round"; c.setLineDash([8, 6]);
  c.beginPath();
  ROUTE.forEach(([rx, ry], i) => (i ? c.lineTo(x + rx * sx, y + ry * sy) : c.moveTo(x + rx * sx, y + ry * sy)));
  c.stroke(); c.setLineDash([]);
  for (const lm of LANDMARKS) {
    c.fillStyle = state.discovered.has(lm.id) ? "#ffd60a" : "rgba(255,255,255,0.85)";
    c.beginPath(); c.arc(x + lm.x * sx, y + lm.y * sy, 4.6, 0, 7); c.fill();
    c.strokeStyle = "#17352b"; c.lineWidth = 1.6; c.stroke();
  }
  const q = QUESTS[state.questIndex];
  if (q) {
    const t = landmarkById(q.at);
    c.font = "24px system-ui, sans-serif"; c.textAlign = "center";
    c.fillText("⭐", x + t.x * sx, y + t.y * sy - 8);
  }
  const p = state.player;
  c.save(); c.translate(x + p.x * sx, y + p.y * sy); c.rotate(p.angle);
  c.fillStyle = "#ff3355"; c.strokeStyle = "#ffffff"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(13, 0); c.lineTo(-9, -8); c.lineTo(-5, 0); c.lineTo(-9, 8); c.closePath(); c.fill(); c.stroke();
  c.restore();
  c.restore();
  c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.stroke();
}

export function drawHud(c, W, H, state) {
  const q = QUESTS[state.questIndex];
  // Title and purse, top-left.
  panel(c, 18, 16, 430, 76);
  c.textAlign = "left"; c.fillStyle = "#fff3d6";
  c.font = "bold 31px Georgia, serif";
  c.fillText("LEMBAH ARUNIKA", 38, 52);
  c.font = "600 19px system-ui, sans-serif"; c.fillStyle = "#cfe8d8";
  const clock = state.clockLabel;
  c.fillText(`${clock}   •   ${state.coins} koin   •   ${state.discovered.size}/9 tempat ditemukan`, 38, 80);

  // Task card, top-right: what, where, how far, and the route in words.
  panel(c, W - 452, 16, 434, q ? 222 : 150);
  c.fillStyle = "#ffd60a"; c.font = "bold 20px system-ui, sans-serif";
  c.fillText(q ? `⭐ TUGAS ${state.questIndex + 1}/6 — FESTIVAL LENTERA` : "🏆 FESTIVAL LENTERA MENYALA!", W - 428, 50);
  c.fillStyle = "#ffffff"; c.font = "bold 27px system-ui, sans-serif";
  if (q) {
    const target = landmarkById(q.at);
    const dist = Math.round(Math.hypot(state.player.x - target.x, state.player.y - target.y) / 10);
    const titleEnd = wrap(c, q.title, W - 428, 88, 390, 32);
    c.font = "20px system-ui, sans-serif"; c.fillStyle = "#dcefe2";
    const endY = wrap(c, q.text, W - 428, titleEnd + 36, 392, 26);
    c.fillStyle = "#ffe9b8"; c.font = "bold 20px system-ui, sans-serif";
    c.fillText(`★ ${target.name} • ${dist} m • rute emas`, W - 428, endY + 36);
  } else {
    c.font = "21px system-ui, sans-serif"; c.fillStyle = "#dcefe2";
    wrap(c, "Jelajahi bebas: berlayar, bersepeda, temukan 9 landmark.", W - 428, 92, 392, 28);
  }

  drawMinimap(c, 26, H - 292, 320, state);

  // Satchel, stamina and vehicle, bottom-right.
  panel(c, W - 452, H - 138, 434, 120);
  c.fillStyle = "#ffe9b8"; c.font = "bold 20px system-ui, sans-serif";
  const vehicle = state.player.vehicle === "boat" ? "⛵ Berlayar" : state.player.vehicle === "bike" ? "🚲 Bersepeda" : "🚶 Jalan kaki";
  c.fillText(`Tas: ${state.player.carrying ?? "kosong"}    •    ${vehicle}`, W - 428, H - 102);
  c.fillStyle = "rgba(255,255,255,0.22)";
  c.beginPath(); c.roundRect(W - 428, H - 88, 386, 16, 8); c.fill();
  c.fillStyle = state.stamina > 0.25 ? "#7be495" : "#ff8a5c";
  c.beginPath(); c.roundRect(W - 428, H - 88, 386 * state.stamina, 16, 8); c.fill();
  c.fillStyle = "#dcefe2"; c.font = "600 18px system-ui, sans-serif";
  c.fillText("WASD • Shift lari • E • klik tuju • M peta", W - 428, H - 40);

  if (state.toast && state.time < state.toastUntil) {
    c.font = "bold 24px system-ui, sans-serif"; c.textAlign = "center";
    const w = Math.min(W - 160, c.measureText(state.toast).width + 52);
    panel(c, W / 2 - w / 2, 252, w, 54, 27);
    c.fillStyle = "#fff8e7"; c.fillText(state.toast, W / 2, 287);
    c.textAlign = "left";
  }
  if (state.prompt) {
    c.font = "bold 24px system-ui, sans-serif"; c.textAlign = "center";
    const w = c.measureText(state.prompt).width + 52;
    panel(c, W / 2 - w / 2, H - 104, w, 54, 27);
    c.fillStyle = "#ffe9b8"; c.fillText(state.prompt, W / 2, H - 69);
    c.textAlign = "left";
  }
  if (state.showMap) drawBigMap(c, W, H, state);
  if (state.festival) drawFestivalBanner(c, W, H, state);
}

function drawBigMap(c, W, H, state) {
  if (!miniBase) bakeMini();
  c.fillStyle = "rgba(8,20,26,0.72)"; c.fillRect(0, 0, W, H);
  const w = Math.min(W - 420, (H - 262) * 1.333), h = w * 0.75;
  const x = (W - w) / 2, y = (H - h) / 2 + 24, sx = w / WORLD.w, sy = h / WORLD.h;
  panel(c, x - 22, y - 72, w + 44, h + 122, 22);
  c.fillStyle = "#fff3d6"; c.font = "bold 25px Georgia, serif"; c.textAlign = "center";
  c.fillText("PETA LEMBAH ARUNIKA — rute emas Festival Lentera", W / 2, y - 32);
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip();
  c.drawImage(miniBase, x, y, w, h);
  c.strokeStyle = "#ffb703"; c.lineWidth = 5; c.setLineDash([13, 9]); c.lineJoin = "round";
  c.beginPath();
  ROUTE.forEach(([rx, ry], i) => (i ? c.lineTo(x + rx * sx, y + ry * sy) : c.moveTo(x + rx * sx, y + ry * sy)));
  c.stroke(); c.setLineDash([]);
  c.restore();
  c.textAlign = "center";
  for (const lm of LANDMARKS) {
    const lx = x + lm.x * sx, ly = y + lm.y * sy;
    c.font = "27px system-ui, sans-serif";
    c.fillText(lm.icon, lx, ly - 8);
    c.font = "bold 19px system-ui, sans-serif";
    const label = lm.name, tw = c.measureText(label).width + 18;
    c.fillStyle = "rgba(16,34,38,0.88)";
    c.beginPath(); c.roundRect(lx - tw / 2, ly + 4, tw, 30, 15); c.fill();
    c.fillStyle = "#fff8e7"; c.fillText(label, lx, ly + 26);
  }
  const q = QUESTS[state.questIndex];
  if (q) {
    const t = landmarkById(q.at);
    c.font = "40px system-ui, sans-serif";
    c.fillText("⭐", x + t.x * sx, y + t.y * sy - 34);
  }
  const p = state.player;
  c.save(); c.translate(x + p.x * sx, y + p.y * sy); c.rotate(p.angle);
  c.fillStyle = "#ff3355"; c.strokeStyle = "#fff"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(20, 0); c.lineTo(-13, -12); c.lineTo(-7, 0); c.lineTo(-13, 12); c.closePath(); c.fill(); c.stroke();
  c.restore();
  c.fillStyle = "#ffe9b8"; c.font = "bold 21px system-ui, sans-serif";
  c.fillText(q ? `⭐ Tugas berikutnya: ${q.title} — tekan M untuk kembali menjelajah` : "Semua tugas selesai — tekan M untuk kembali", W / 2, y + h + 42);
  c.textAlign = "left";
}

function drawFestivalBanner(c, W, H, state) {
  const t = state.time;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(t * 0.7 + i) * 26) % W;
    const y = H - ((t * 34 + i * 61) % (H + 120)) + 40;
    c.fillStyle = ["#ff5964", "#ffd166", "#ff9f1c", "#ffe74c"][i % 4];
    c.globalAlpha = 0.92;
    c.beginPath(); c.ellipse(x, y, 13, 17, 0, 0, 7); c.fill();
    c.globalAlpha = 0.3; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill();
    c.globalAlpha = 1;
  }
}
