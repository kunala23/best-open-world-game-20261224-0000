// People, animals and vehicles: everyone who crosses Arunika Vale.
import { boatArt } from "./render-world.js";

export const NPCS = [
  { name: "Kapten Sari", home: [520, 1760], coat: "#e63946", hat: "#ffd166", line: "Peti lentera siap, nakhoda kecil!" },
  { name: "Bibi Laras", home: [1380, 1540], coat: "#9b5de5", hat: "#f15bb5", line: "Festival malam ini harus meriah!" },
  { name: "Pak Bimo", home: [2540, 1900], coat: "#457b9d", hat: "#f1faee", line: "Suar jangan sampai padam." },
  { name: "Nek Wulan", home: [2300, 640], coat: "#588157", hat: "#dad7cd", line: "Herbal langit tumbuh di puncak." },
  { name: "Dara", home: [2470, 1140], coat: "#06d6a0", hat: "#ffd166", line: "Teh senja paling wangi sore ini." },
  { name: "Joko", home: [1010, 1240], coat: "#f78c6b", hat: "#606c38", line: "Sepedaku boleh kau pinjam!" },
  { name: "Maya", home: [850, 860], coat: "#118ab2", hat: "#ffe74c", line: "Kincir Bara berputar kencang hari ini." },
  { name: "Raka", home: [1560, 780], coat: "#ef476f", hat: "#073b4c", line: "Danau Cermin jernih sekali." },
];

function person(c, x, y, scale, coat, hat, walkPhase, facing, name) {
  const bob = Math.abs(Math.sin(walkPhase)) * 4;
  c.fillStyle = "rgba(30,45,30,0.32)";
  c.beginPath(); c.ellipse(x, y + 26 * scale, 24 * scale, 8 * scale, 0, 0, 7); c.fill();
  const legSwing = Math.sin(walkPhase) * 11 * scale;
  c.strokeStyle = "#3a3f58"; c.lineWidth = 9 * scale; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y + 6 * scale); c.lineTo(x + legSwing, y + 26 * scale); c.stroke();
  c.beginPath(); c.moveTo(x, y + 6 * scale); c.lineTo(x - legSwing, y + 26 * scale); c.stroke();
  c.fillStyle = coat;
  c.beginPath(); c.roundRect(x - 17 * scale, y - 30 * scale - bob, 34 * scale, 42 * scale, 13 * scale); c.fill();
  c.strokeStyle = coat; c.lineWidth = 9 * scale;
  c.beginPath(); c.moveTo(x - 15 * scale, y - 20 * scale - bob); c.lineTo(x - 24 * scale - legSwing * 0.6, y + 2 * scale); c.stroke();
  c.beginPath(); c.moveTo(x + 15 * scale, y - 20 * scale - bob); c.lineTo(x + 24 * scale + legSwing * 0.6, y + 2 * scale); c.stroke();
  c.fillStyle = "#f2c49b";
  c.beginPath(); c.arc(x, y - 46 * scale - bob, 16 * scale, 0, 7); c.fill();
  c.fillStyle = "#2b2118";
  c.beginPath(); c.arc(x + facing * 5 * scale - 5 * scale, y - 47 * scale - bob, 2.4 * scale, 0, 7); c.fill();
  c.beginPath(); c.arc(x + facing * 5 * scale + 6 * scale, y - 47 * scale - bob, 2.4 * scale, 0, 7); c.fill();
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 2.4 * scale;
  c.beginPath(); c.arc(x + facing * 4 * scale, y - 40 * scale - bob, 6 * scale, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = hat;
  c.beginPath(); c.ellipse(x, y - 58 * scale - bob, 24 * scale, 7 * scale, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y - 60 * scale - bob, 14 * scale, Math.PI, 0); c.fill();
  if (name) {
    c.font = "bold 19px system-ui, sans-serif"; c.textAlign = "center";
    const w = c.measureText(name).width + 20;
    c.fillStyle = "rgba(18,30,44,0.78)";
    c.beginPath(); c.roundRect(x - w / 2, y - 108 * scale, w, 30, 15); c.fill();
    c.fillStyle = "#fff8e7"; c.fillText(name, x, y - 108 * scale + 21);
  }
}

export function drawPlayer(c, p, time) {
  if (p.vehicle === "boat") {
    c.save(); c.translate(p.x, p.y); c.scale(1.55, 1.55); c.translate(-p.x, -p.y);
    boatArt(c, p.x, p.y, p.angle, "#e76f51");
    c.restore();
    person(c, p.x, p.y - 10, 1, "#ffb703", "#e63946", 0, Math.cos(p.angle) >= 0 ? 1 : -1, "Kamu • Nakhoda");
    return;
  }
  if (p.vehicle === "bike") drawBike(c, p.x, p.y + 14, p.angle, "#e63946");
  // Backpack first so it sits behind the coat, scarf fluttering behind.
  c.fillStyle = "#2a9d8f";
  c.beginPath(); c.roundRect(p.x - 26, p.y - 34, 20, 34, 8); c.fill();
  c.fillStyle = "#ffd166"; c.fillRect(p.x - 26, p.y - 22, 20, 8);
  c.strokeStyle = "#ef476f"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(p.x - 8, p.y - 36);
  c.quadraticCurveTo(p.x - 34, p.y - 30 + Math.sin(time * 7) * 6, p.x - 48, p.y - 18 + Math.sin(time * 7 + 1) * 8);
  c.stroke();
  person(c, p.x, p.y, 1.12, "#ffb703", "#e63946", p.walkPhase, p.facing, "Kamu • Penjelajah");
  if (p.carrying) {
    const bob = Math.sin(time * 3) * 3;
    c.fillStyle = "#c98a4b"; c.fillRect(p.x + 22, p.y - 46 + bob, 30, 26);
    c.strokeStyle = "#8a5a3b"; c.lineWidth = 3; c.strokeRect(p.x + 22, p.y - 46 + bob, 30, 26);
    c.beginPath(); c.moveTo(p.x + 37, p.y - 46 + bob); c.lineTo(p.x + 37, p.y - 20 + bob); c.stroke();
    c.fillStyle = "#ffd60a"; c.beginPath(); c.arc(p.x + 37, p.y - 33 + bob, 5, 0, 7); c.fill();
  }
}

export function drawNpc(c, npc, time, near) {
  const wander = Math.sin(time * 0.35 + npc.home[0]) * 46;
  const x = npc.home[0] + wander, y = npc.home[1] + Math.cos(time * 0.27 + npc.home[1]) * 22;
  person(c, x, y, 1, npc.coat, npc.hat, time * 5 + npc.home[0], wander > 0 ? 1 : -1, npc.name);
  if (near) {
    c.font = "20px system-ui, sans-serif"; c.textAlign = "center";
    const w = c.measureText(npc.line).width + 30;
    c.fillStyle = "rgba(255,251,238,0.96)";
    c.beginPath(); c.roundRect(x - w / 2, y - 158, w, 40, 14); c.fill();
    c.beginPath(); c.moveTo(x - 10, y - 118); c.lineTo(x + 10, y - 118); c.lineTo(x, y - 104); c.closePath(); c.fill();
    c.fillStyle = "#243044"; c.fillText(npc.line, x, y - 132);
  }
  return { x, y };
}

export function drawBike(c, x, y, angle, color) {
  c.save(); c.translate(x, y); c.rotate(angle * 0.12);
  c.strokeStyle = "#22223b"; c.lineWidth = 5;
  for (const dx of [-30, 30]) { c.beginPath(); c.arc(dx, 0, 17, 0, 7); c.stroke(); }
  c.strokeStyle = color; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.moveTo(-30, 0); c.lineTo(-6, -24); c.lineTo(24, -22); c.lineTo(30, 0);
  c.moveTo(-6, -24); c.lineTo(2, 0); c.lineTo(-30, 0); c.moveTo(2, 0); c.lineTo(24, -22); c.stroke();
  c.strokeStyle = "#22223b"; c.lineWidth = 5;
  c.beginPath(); c.moveTo(24, -22); c.lineTo(30, -36); c.moveTo(20, -38); c.lineTo(40, -38); c.stroke();
  c.fillStyle = "#6b4a2b"; c.fillRect(-16, -30, 20, 7);
  c.restore();
}

export function drawDeer(c, x, y, time, seed) {
  const graze = Math.sin(time * 0.7 + seed) > 0.2;
  c.fillStyle = "rgba(30,45,30,0.3)"; c.beginPath(); c.ellipse(x, y + 22, 36, 9, 0, 0, 7); c.fill();
  c.strokeStyle = "#8a5a3b"; c.lineWidth = 6; c.lineCap = "round";
  for (const dx of [-22, -12, 16, 26]) { c.beginPath(); c.moveTo(x + dx, y + 2); c.lineTo(x + dx, y + 24); c.stroke(); }
  c.fillStyle = "#b07d4f"; c.beginPath(); c.ellipse(x, y - 8, 38, 20, 0, 0, 7); c.fill();
  c.fillStyle = "#e8d3ae";
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 22 + i * 11, y - 14 + (i % 2) * 9, 3.5, 0, 7); c.fill(); }
  const hx = x + 42, hy = graze ? y + 8 : y - 34;
  c.strokeStyle = "#b07d4f"; c.lineWidth = 13;
  c.beginPath(); c.moveTo(x + 30, y - 14); c.lineTo(hx, hy); c.stroke();
  c.fillStyle = "#c08d5a"; c.beginPath(); c.ellipse(hx + 8, hy, 15, 10, 0.4, 0, 7); c.fill();
  c.strokeStyle = "#7a5230"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(hx, hy - 8); c.lineTo(hx - 8, hy - 30); c.moveTo(hx - 4, hy - 20); c.lineTo(hx - 18, hy - 26); c.stroke();
  c.beginPath(); c.moveTo(hx + 8, hy - 8); c.lineTo(hx + 6, hy - 32); c.moveTo(hx + 7, hy - 22); c.lineTo(hx - 4, hy - 34); c.stroke();
}

export function drawBirds(c, view, time) {
  c.strokeStyle = "rgba(35,45,70,0.75)"; c.lineWidth = 3.4; c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const x = view.x + ((i * 331 + time * (34 + i * 4)) % (view.w + 240)) - 120;
    const y = view.y + 70 + (i % 4) * 54 + Math.sin(time * 2 + i * 2) * 12;
    const flap = Math.sin(time * 9 + i * 1.7) * 8;
    c.beginPath();
    c.moveTo(x - 17, y + flap); c.quadraticCurveTo(x - 6, y - 7, x, y);
    c.quadraticCurveTo(x + 6, y - 7, x + 17, y + flap);
    c.stroke();
  }
}
