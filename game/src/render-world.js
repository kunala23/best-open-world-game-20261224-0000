// Painting Arunika Vale: terrain baked once, then living details per frame.
import { WORLD, LANDMARKS, ROUTE, BRANCHES, TREES, PINES, ROCKS, FLOWERS, REEDS, heightAt } from "./world-data.js";

let terrain = null;

function terrainColor(h, x, y) {
  const v = Math.sin(x * 0.021 + y * 0.017) * 6 + Math.sin(x * 0.003 - y * 0.005) * 8;
  if (h < 0.16) return "#1668a8";
  if (h < 0.24) return "#1d84c4";
  if (h < 0.30) return "#35a6d8";
  if (h < 0.35) return "#eed9a4";
  if (h < 0.42) return `rgb(${116 + v},${196 + v},${96 + v})`;
  if (h < 0.58) return `rgb(${84 + v},${178 + v},${82 + v})`;
  if (h < 0.72) return `rgb(${58 + v},${152 + v},${72 + v})`;
  if (h < 0.88) return `rgb(${96 + v},${138 + v},${84 + v})`;
  if (h < 1.02) return "#8d8a7d";
  return "#f4f7f5";
}

function bakeTerrain() {
  terrain = document.createElement("canvas");
  terrain.width = WORLD.w; terrain.height = WORLD.h;
  const c = terrain.getContext("2d");
  const tile = 10;
  for (let y = 0; y < WORLD.h; y += tile)
    for (let x = 0; x < WORLD.w; x += tile) {
      c.fillStyle = terrainColor(heightAt(x + tile / 2, y + tile / 2), x, y);
      c.fillRect(x, y, tile + 1, tile + 1);
    }
  // Rice paddies and crop fields near the village and windmill.
  const fields = [
    [820, 1420, 300, 150, "#a8d95e"], [1120, 1420, 240, 130, "#7fc24e"],
    [620, 900, 340, 170, "#e8c85a"], [980, 880, 260, 140, "#cfe06a"],
    [2050, 1500, 320, 160, "#9ad05a"], [2380, 1380, 260, 140, "#e2b84e"],
  ];
  for (const [x, y, w, h, col] of fields) {
    c.fillStyle = col; c.globalAlpha = 0.85;
    c.beginPath(); c.roundRect(x, y, w, h, 26); c.fill();
    c.globalAlpha = 0.35; c.strokeStyle = "#5d8a3a"; c.lineWidth = 3;
    for (let i = 1; i < 6; i++) {
      c.beginPath(); c.moveTo(x + 8, y + (h / 6) * i); c.lineTo(x + w - 8, y + (h / 6) * i); c.stroke();
    }
    c.globalAlpha = 1;
  }
  drawRoad(c, ROUTE, 34, "#c9a86a");
  for (const b of BRANCHES) drawRoad(c, b, 24, "#cdb27c");
  return terrain;
}

function drawRoad(c, pts, width, color) {
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [w, col] of [[width + 10, "rgba(90,70,40,0.35)"], [width, color]]) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  c.strokeStyle = "rgba(255,244,214,0.55)"; c.lineWidth = 3; c.setLineDash([16, 22]);
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke(); c.setLineDash([]);
}

const inView = (p, v, m = 90) => p.x > v.x - m && p.x < v.x + v.w + m && p.y > v.y - m && p.y < v.y + v.h + m;

function tree(c, p, pine) {
  const s = 0.8 + p.r * 0.7;
  c.fillStyle = "rgba(30,60,30,0.28)";
  c.beginPath(); c.ellipse(p.x + 7 * s, p.y + 9 * s, 20 * s, 9 * s, 0, 0, 7); c.fill();
  c.fillStyle = "#6b4a2b"; c.fillRect(p.x - 3 * s, p.y - 4 * s, 6 * s, 14 * s);
  if (pine) {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#1e6b46", "#278254", "#319b62"][i];
      const w = (30 - i * 7) * s, y = p.y - 6 * s - i * 17 * s;
      c.beginPath(); c.moveTo(p.x - w / 2, y); c.lineTo(p.x + w / 2, y); c.lineTo(p.x, y - 30 * s); c.closePath(); c.fill();
    }
  } else {
    const greens = ["#2e8b4f", "#3aa35c", "#57b96a", "#7cc46a"];
    for (let i = 0; i < 4; i++) {
      c.fillStyle = greens[i];
      const a = p.a + i * 1.7, d = i ? 11 * s : 0;
      c.beginPath(); c.arc(p.x + Math.cos(a) * d, p.y - 18 * s + Math.sin(a) * d * 0.6, (19 - i * 2.5) * s, 0, 7); c.fill();
    }
    if (p.r > 0.82) { // blossom trees sprinkle pink through the vale
      c.fillStyle = "rgba(255,183,213,0.9)";
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(p.x + Math.cos(p.a + i * 2.4) * 14 * s, p.y - 22 * s + Math.sin(i * 3.1) * 8 * s, 4.5 * s, 0, 7); c.fill(); }
    }
  }
}

function house(c, x, y, s, roof, wall = "#fff3dc") {
  c.fillStyle = "rgba(40,50,30,0.3)";
  c.beginPath(); c.ellipse(x + 8 * s, y + 30 * s, 44 * s, 13 * s, 0, 0, 7); c.fill();
  c.fillStyle = wall; c.fillRect(x - 34 * s, y - 8 * s, 68 * s, 40 * s);
  c.fillStyle = roof;
  c.beginPath(); c.moveTo(x - 44 * s, y - 6 * s); c.lineTo(x, y - 44 * s); c.lineTo(x + 44 * s, y - 6 * s); c.closePath(); c.fill();
  c.fillStyle = "#7a5230"; c.fillRect(x - 8 * s, y + 6 * s, 16 * s, 26 * s);
  c.fillStyle = "#ffe9a8"; c.fillRect(x - 26 * s, y + 4 * s, 13 * s, 13 * s); c.fillRect(x + 14 * s, y + 4 * s, 13 * s, 13 * s);
}

function stall(c, x, y, color) {
  c.fillStyle = "rgba(40,50,30,0.3)"; c.beginPath(); c.ellipse(x + 5, y + 26, 40, 10, 0, 0, 7); c.fill();
  c.fillStyle = "#8a613c"; c.fillRect(x - 34, y - 2, 68, 28);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff7e8" : color; c.fillRect(x - 42 + i * 14, y - 30, 14, 24); }
  c.fillStyle = color; c.beginPath(); c.moveTo(x - 44, y - 6); c.lineTo(x + 44, y - 6); c.lineTo(x + 36, y + 2); c.lineTo(x - 36, y + 2); c.closePath(); c.fill();
  const goods = ["#ff8a5c", "#ffd166", "#8ac926", "#ef476f"];
  goods.forEach((g, i) => { c.fillStyle = g; c.beginPath(); c.arc(x - 24 + i * 16, y + 10, 7, 0, 7); c.fill(); });
}

function landmarkArt(c, lm, time, dusk) {
  const { x, y } = lm;
  if (lm.kind === "harbor") {
    c.fillStyle = "#9a6b40"; c.fillRect(x - 190, y + 40, 300, 26); // pier
    c.strokeStyle = "#75502e"; c.lineWidth = 4;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x - 180 + i * 40, y + 40); c.lineTo(x - 180 + i * 40, y + 66); c.stroke(); }
    house(c, x + 90, y - 40, 1.1, "#2a9d8f"); house(c, x + 190, y + 10, 0.9, "#e76f51");
    for (let i = 0; i < 7; i++) { c.fillStyle = ["#c98a4b", "#a9713d", "#e0aa66"][i % 3]; c.fillRect(x - 60 + (i % 4) * 34, y - 30 + Math.floor(i / 4) * 32, 30, 30); }
    boatArt(c, x - 230, y + 130 + Math.sin(time * 1.3) * 4, 0.4, "#e63946");
    boatArt(c, x - 60, y + 190 + Math.cos(time * 1.1) * 4, -0.3, "#457b9d");
  } else if (lm.kind === "market") {
    stall(c, x - 150, y - 60, "#ef476f"); stall(c, x - 40, y - 90, "#f78c6b");
    stall(c, x + 80, y - 70, "#06d6a0"); stall(c, x + 160, y + 20, "#118ab2");
    stall(c, x - 140, y + 60, "#ffd166"); stall(c, x + 30, y + 80, "#9b5de5");
    house(c, x - 230, y - 130, 1, "#c75146"); house(c, x + 240, y - 120, 1.05, "#7f5539");
    // Lantern strings across the plaza.
    for (let row = 0; row < 3; row++) {
      const y0 = y - 120 + row * 90;
      c.strokeStyle = "rgba(60,40,20,0.6)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 220, y0); c.quadraticCurveTo(x, y0 + 46, x + 220, y0); c.stroke();
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, lx = x - 220 + t * 440, ly = y0 + Math.sin(t * Math.PI) * 34 + 8;
        c.fillStyle = ["#ff5964", "#ffd166", "#ff9f1c", "#ffe74c"][i % 4];
        c.beginPath(); c.ellipse(lx, ly, 10, 13, 0, 0, 7); c.fill();
        if (dusk > 0.25) { c.fillStyle = `rgba(255,190,80,${0.25 * dusk})`; c.beginPath(); c.arc(lx, ly, 26, 0, 7); c.fill(); }
      }
    }
  } else if (lm.kind === "lighthouse") {
    c.fillStyle = "rgba(40,50,30,0.3)"; c.beginPath(); c.ellipse(x + 12, y + 66, 58, 15, 0, 0, 7); c.fill();
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "#f1faee" : "#e63946"; const w = 62 - i * 6; c.fillRect(x - w / 2, y + 30 - i * 34, w, 34); }
    c.fillStyle = "#1d3557"; c.fillRect(x - 24, y - 158, 48, 22);
    c.fillStyle = "#ffd60a"; c.beginPath(); c.arc(x, y - 147, 13, 0, 7); c.fill();
    c.fillStyle = "#1d3557"; c.beginPath(); c.moveTo(x - 32, y - 158); c.lineTo(x, y - 196); c.lineTo(x + 32, y - 158); c.closePath(); c.fill();
    if (dusk > 0.15) {
      const a = time * 0.5;
      const grad = c.createRadialGradient(x, y - 147, 10, x, y - 147, 430);
      grad.addColorStop(0, `rgba(255,230,140,${0.5 * dusk})`); grad.addColorStop(1, "rgba(255,230,140,0)");
      c.fillStyle = grad;
      c.beginPath(); c.moveTo(x, y - 147);
      c.lineTo(x + Math.cos(a - 0.16) * 430, y - 147 + Math.sin(a - 0.16) * 430);
      c.lineTo(x + Math.cos(a + 0.16) * 430, y - 147 + Math.sin(a + 0.16) * 430);
      c.closePath(); c.fill();
    }
    house(c, x - 130, y + 30, 0.85, "#457b9d");
  } else if (lm.kind === "windmill") {
    house(c, x - 150, y + 60, 0.95, "#bc6c25"); house(c, x + 150, y + 80, 0.85, "#606c38");
    c.fillStyle = "#e9dcc3";
    c.beginPath(); c.moveTo(x - 42, y + 70); c.lineTo(x - 24, y - 110); c.lineTo(x + 24, y - 110); c.lineTo(x + 42, y + 70); c.closePath(); c.fill();
    c.fillStyle = "#9c6644"; c.beginPath(); c.moveTo(x - 34, y - 108); c.lineTo(x, y - 152); c.lineTo(x + 34, y - 108); c.closePath(); c.fill();
    c.save(); c.translate(x, y - 96); c.rotate(time * 0.45);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = "#fff7e8"; c.fillRect(8, -13, 104, 26);
      c.strokeStyle = "#9c6644"; c.lineWidth = 3; c.strokeRect(8, -13, 104, 26);
    }
    c.restore();
    c.fillStyle = "#7a5230"; c.beginPath(); c.arc(x, y - 96, 11, 0, 7); c.fill();
  } else if (lm.kind === "temple") {
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#b8b2a7" : "#a49d90"; c.fillRect(x - 90 + i * 4, y + 96 - i * 22, 180 - i * 8, 20); }
    c.fillStyle = "#c1121f"; c.fillRect(x - 86, y - 60, 16, 130); c.fillRect(x + 70, y - 60, 16, 130);
    c.fillRect(x - 118, y - 88, 236, 20); c.fillRect(x - 96, y - 44, 192, 14);
    for (let tier = 0; tier < 3; tier++) {
      const w = 150 - tier * 34, ty = y - 96 - tier * 58;
      c.fillStyle = "#8d0801"; c.beginPath(); c.moveTo(x - w / 2 - 22, ty); c.quadraticCurveTo(x, ty - 30, x + w / 2 + 22, ty); c.lineTo(x + w / 2, ty + 14); c.lineTo(x - w / 2, ty + 14); c.closePath(); c.fill();
      c.fillStyle = "#f4e9d8"; c.fillRect(x - w / 2 + 12, ty + 12, w - 24, 40);
      c.fillStyle = "#ffd60a"; c.fillRect(x - 10, ty + 22, 20, 26);
    }
    c.strokeStyle = "#ffd60a"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y - 272); c.lineTo(x, y - 316); c.stroke();
    c.fillStyle = "#ffd60a"; c.beginPath(); c.arc(x, y - 324, 9, 0, 7); c.fill();
  } else if (lm.kind === "lake") {
    c.fillStyle = "#9a6b40"; c.fillRect(x - 30, y + 150, 190, 22);
    boatArt(c, x + 210, y + 120 + Math.sin(time * 1.2) * 3, 0.2, "#2a9d8f");
    house(c, x - 190, y + 210, 0.9, "#588157");
  } else if (lm.kind === "bridge") {
    c.strokeStyle = "#6b4a2b"; c.lineWidth = 16; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 170, y + 40); c.quadraticCurveTo(x, y - 70, x + 170, y + 40); c.stroke();
    c.strokeStyle = "#a9713d"; c.lineWidth = 7;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, bx = x - 170 + t * 340, by = y + 40 - Math.sin(t * Math.PI) * 78;
      c.beginPath(); c.moveTo(bx, by - 18); c.lineTo(bx, by + 16); c.stroke();
    }
    tree(c, { x: x - 200, y: y + 30, r: 0.9, a: 1 }, false);
    tree(c, { x: x + 205, y: y + 26, r: 0.8, a: 3 }, false);
  } else if (lm.kind === "tea") {
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = i % 2 ? "#4c956c" : "#74c69d"; c.lineWidth = 26;
      c.beginPath(); c.arc(x, y + 60, 90 + i * 42, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    }
    house(c, x, y + 90, 0.9, "#40916c");
  } else if (lm.kind === "village") {
    house(c, x - 160, y - 50, 1, "#bc6c25"); house(c, x - 30, y - 90, 1.1, "#dda15e");
    house(c, x + 120, y - 40, 0.95, "#606c38"); house(c, x - 90, y + 70, 0.9, "#9c6644");
    house(c, x + 80, y + 80, 1, "#c75146");
  }
}

export function boatArt(c, x, y, angle, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = "rgba(10,50,80,0.3)"; c.beginPath(); c.ellipse(6, 12, 52, 16, 0, 0, 7); c.fill();
  c.fillStyle = color;
  c.beginPath(); c.moveTo(-52, 0); c.quadraticCurveTo(0, 30, 58, 0); c.quadraticCurveTo(0, -14, -52, 0); c.fill();
  c.fillStyle = "#8a613c"; c.fillRect(-4, -58, 7, 62);
  c.fillStyle = "#fff7e8";
  c.beginPath(); c.moveTo(4, -56); c.lineTo(4, -4); c.lineTo(44, -4); c.closePath(); c.fill();
  c.fillStyle = "#ffd166";
  c.beginPath(); c.moveTo(-6, -50); c.lineTo(-6, -4); c.lineTo(-34, -4); c.closePath(); c.fill();
  c.restore();
}

export function drawWorld(c, view, time, dusk, questTarget) {
  if (!terrain) bakeTerrain();
  c.drawImage(terrain, view.x, view.y, view.w, view.h, view.x, view.y, view.w, view.h);
  // Animated sparkle on the water.
  c.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 90; i++) {
    const x = view.x + ((i * 613 + Math.floor(time * 2) * 37) % Math.max(1, Math.floor(view.w)));
    const y = view.y + ((i * 389) % Math.max(1, Math.floor(view.h)));
    if (heightAt(x, y) < 0.3) c.fillRect(x, y + Math.sin(time * 3 + i) * 2, 14, 3);
  }
  for (const f of FLOWERS) if (inView(f, view, 30)) {
    c.fillStyle = ["#ff8fab", "#ffd166", "#ffffff", "#c77dff"][Math.floor(f.r * 4)];
    c.beginPath(); c.arc(f.x, f.y, 4, 0, 7); c.fill();
  }
  for (const r of REEDS) if (inView(r, view, 40)) {
    c.strokeStyle = "#3d7a44"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(r.x, r.y); c.quadraticCurveTo(r.x + 5, r.y - 16, r.x + Math.sin(time + r.a) * 7, r.y - 30); c.stroke();
  }
  // Golden quest route over the road, marching dashes toward the task.
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "rgba(255,183,3,0.9)"; c.lineWidth = 7; c.setLineDash([26, 20]);
  c.lineDashOffset = -time * 60;
  c.beginPath();
  ROUTE.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke(); c.setLineDash([]);
  for (const lm of LANDMARKS) if (inView(lm, view, 420)) landmarkArt(c, lm, time, dusk);
  const flora = [...TREES.map((p) => [p, false]), ...PINES.map((p) => [p, true])]
    .filter(([p]) => inView(p, view)).sort((a, b) => a[0].y - b[0].y);
  for (const [p, pine] of flora) tree(c, p, pine);
  for (const r of ROCKS) if (inView(r, view, 50)) {
    c.fillStyle = "#9b968a"; c.beginPath(); c.ellipse(r.x, r.y, 12 + r.r * 16, 9 + r.r * 10, r.a, 0, 7); c.fill();
    c.fillStyle = "#b5b0a4"; c.beginPath(); c.ellipse(r.x - 4, r.y - 5, 8 + r.r * 9, 6 + r.r * 6, r.a, 0, 7); c.fill();
  }
  // Pulsing beacon on the current task so the route has a destination.
  if (questTarget) {
    const pulse = 1 + Math.sin(time * 4) * 0.18;
    c.fillStyle = "rgba(255,183,3,0.28)";
    c.beginPath(); c.arc(questTarget.x, questTarget.y, 64 * pulse, 0, 7); c.fill();
    c.strokeStyle = "#ffb703"; c.lineWidth = 5;
    c.beginPath(); c.arc(questTarget.x, questTarget.y, 46 * pulse, 0, 7); c.stroke();
    const bob = Math.sin(time * 3.2) * 10;
    c.fillStyle = "#ffb703";
    c.beginPath(); c.moveTo(questTarget.x, questTarget.y - 108 + bob);
    c.lineTo(questTarget.x - 24, questTarget.y - 152 + bob);
    c.lineTo(questTarget.x + 24, questTarget.y - 152 + bob); c.closePath(); c.fill();
    c.fillStyle = "#5c3d00"; c.font = "bold 34px system-ui, sans-serif";
    c.textAlign = "center"; c.fillText("!", questTarget.x, questTarget.y - 122 + bob);
  }
  // Drifting cloud shadows give the valley depth.
  c.fillStyle = "rgba(255,255,255,0.16)";
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 977 + time * 26) % (WORLD.w + 700)) - 350;
    const cy = 260 + i * 300 + Math.sin(time * 0.2 + i) * 30;
    if (cx > view.x - 320 && cx < view.x + view.w + 320 && cy > view.y - 160 && cy < view.y + view.h + 160) {
      c.beginPath(); c.ellipse(cx, cy, 190, 52, 0, 0, 7); c.ellipse(cx + 110, cy + 16, 130, 40, 0, 0, 7); c.fill();
    }
  }
}

export function drawLandmarkLabels(c, view, discovered) {
  c.textAlign = "center";
  for (const lm of LANDMARKS) {
    if (!inView(lm, view, 260)) continue;
    const label = `${lm.icon} ${lm.name}`;
    c.font = "bold 25px system-ui, sans-serif";
    const w = c.measureText(label).width + 28;
    const y = lm.y - 196;
    c.fillStyle = discovered.has(lm.id) ? "rgba(20,44,32,0.82)" : "rgba(30,34,48,0.72)";
    c.beginPath(); c.roundRect(lm.x - w / 2, y - 26, w, 40, 20); c.fill();
    c.strokeStyle = "rgba(255,214,120,0.85)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#fff8e7"; c.fillText(label, lm.x, y + 3);
  }
}
