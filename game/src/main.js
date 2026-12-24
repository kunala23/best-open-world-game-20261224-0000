// Lembah Arunika: walk, cycle and sail one island to light its festival.
import { WORLD, LANDMARKS, QUESTS, landmarkById, heightAt, isWater } from "./world-data.js";
import { drawWorld, drawLandmarkLabels } from "./render-world.js";
import { NPCS, drawPlayer, drawNpc, drawBike, drawDeer, drawBirds } from "./render-actors.js";
import { drawHud } from "./hud.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;

const state = {
  time: 0, phase: 0.62, questIndex: 0, coins: 25,
  discovered: new Set(["harbor"]), toast: "", toastUntil: 0,
  prompt: "", showMap: false, festival: false, stamina: 1,
  clockLabel: "☀ Siang", waypoint: null,
  player: {
    x: 560, y: 1760, angle: 0, facing: 1, walkPhase: 0,
    vehicle: null, carrying: null, moving: false,
  },
  bike: { x: 1330, y: 1710 },
  boat: { x: 250, y: 1980 },
  zoom: 0.78,
};
const keys = new Set();
let audio = null;
function tone(freq, dur = 0.16) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = freq; osc.type = "sine";
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* silent valley is fine too */ }
}
function toast(text, seconds = 4.5) {
  state.toast = text; state.toastUntil = state.time + seconds;
}

function duskAmount() {
  const p = state.phase;
  if (p < 0.55) return 0;
  if (p < 0.78) return (p - 0.55) / 0.23;
  if (p < 0.92) return 1;
  return Math.max(0, 1 - (p - 0.92) / 0.08);
}
function clockLabel() {
  const p = state.phase;
  if (p < 0.3) return "Pagi";
  if (p < 0.55) return "Siang";
  if (p < 0.78) return "Senja";
  return "Malam lentera";
}

function canStand(x, y) {
  if (x < 60 || y < 60 || x > WORLD.w - 60 || y > WORLD.h - 60) return false;
  const water = isWater(x, y);
  if (state.player.vehicle === "boat") return water;
  // The root bridge is the one dry crossing of the river.
  const onBridge = ((x - 1780) / 225) ** 2 + ((y - 1180) / 85) ** 2 < 1;
  return !water || onBridge;
}
function tryMove(dx, dy) {
  const p = state.player;
  if (canStand(p.x + dx, p.y)) p.x += dx;
  if (canStand(p.x, p.y + dy)) p.y += dy;
}

function questTarget() {
  const q = QUESTS[state.questIndex];
  return q ? landmarkById(q.at) : null;
}
function completeQuest() {
  const q = QUESTS[state.questIndex];
  if (!q) return;
  state.player.carrying = q.item;
  state.coins += 40;
  state.questIndex += 1;
  tone(660); setTimeout(() => tone(880), 130); setTimeout(() => tone(1180), 260);
  if (state.questIndex >= QUESTS.length) {
    state.festival = true; state.phase = 0.84;
    toast("🏆 " + q.done, 9);
  } else toast("✅ " + q.done, 6);
}
function nearestLand(x, y) {
  for (let r = 40; r < 420; r += 30)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (!isWater(nx, ny)) return { x: nx, y: ny };
    }
  return null;
}
function interact() {
  const p = state.player, target = questTarget();
  if (p.vehicle === "bike") {
    state.bike = { x: p.x + 46, y: p.y + 20 }; p.vehicle = null;
    toast("🚲 Turun dari sepeda."); return;
  }
  if (p.vehicle === "boat") {
    const shore = nearestLand(p.x, p.y);
    if (shore) {
      state.boat = { x: p.x, y: p.y };
      p.x = shore.x; p.y = shore.y; p.vehicle = null;
      toast("⚓ Berlabuh. Selamat menjelajah daratan!");
    } else toast("🌊 Terlalu jauh dari pantai untuk turun.");
    return;
  }
  if (target && Math.hypot(p.x - target.x, p.y - target.y) < 190) { completeQuest(); return; }
  if (Math.hypot(p.x - state.bike.x, p.y - state.bike.y) < 110) {
    p.vehicle = "bike"; tone(520); toast("🚲 Bersepeda! Jauh lebih cepat di jalan darat."); return;
  }
  if (Math.hypot(p.x - state.boat.x, p.y - state.boat.y) < 230) {
    p.x = state.boat.x; p.y = state.boat.y; p.vehicle = "boat";
    tone(440); toast("⛵ Berlayar! Kelilingi pulau lewat laut dan danau."); return;
  }
  toast("👀 Tidak ada apa-apa di sini. Ikuti bintang emas di peta.");
}
function currentPrompt() {
  const p = state.player, target = questTarget();
  if (p.vehicle === "bike") return "Tekan E — turun dari sepeda";
  if (p.vehicle === "boat") return nearestLand(p.x, p.y) ? "Tekan E — berlabuh & turun" : "";
  if (target && Math.hypot(p.x - target.x, p.y - target.y) < 190)
    return `Tekan E — ${QUESTS[state.questIndex].title}`;
  if (Math.hypot(p.x - state.bike.x, p.y - state.bike.y) < 110) return "Tekan E — naik sepeda 🚲";
  if (Math.hypot(p.x - state.boat.x, p.y - state.boat.y) < 230) return "Tekan E — naik perahu layar ⛵";
  return "";
}

function update(dt) {
  const p = state.player;
  state.time += dt;
  state.phase = (state.phase + dt / 240) % 1; // a four-minute day
  state.clockLabel = clockLabel();
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (dx || dy) state.waypoint = null;
  if (!dx && !dy && state.waypoint) {
    const wx = state.waypoint.x - p.x, wy = state.waypoint.y - p.y;
    if (Math.hypot(wx, wy) < 26) state.waypoint = null;
    else { dx = wx; dy = wy; }
  }
  const len = Math.hypot(dx, dy);
  p.moving = len > 0 && !state.showMap;
  if (p.moving) {
    const sprint = keys.has("shift") && !p.vehicle && state.stamina > 0.02;
    const speed = p.vehicle === "boat" ? 400 : p.vehicle === "bike" ? 460 : sprint ? 390 : 255;
    if (sprint) state.stamina = Math.max(0, state.stamina - dt * 0.22);
    else state.stamina = Math.min(1, state.stamina + dt * 0.12);
    dx = (dx / len) * speed * dt; dy = (dy / len) * speed * dt;
    p.angle = Math.atan2(dy, dx);
    if (Math.abs(dx) > 0.1) p.facing = dx > 0 ? 1 : -1;
    p.walkPhase += dt * (p.vehicle ? 4 : sprint ? 13 : 9.5);
    tryMove(dx, dy);
  } else state.stamina = Math.min(1, state.stamina + dt * 0.16);

  for (const lm of LANDMARKS) {
    if (!state.discovered.has(lm.id) && Math.hypot(p.x - lm.x, p.y - lm.y) < 300) {
      state.discovered.add(lm.id);
      state.coins += 15; tone(990);
      toast(`${lm.name} ditemukan! ${lm.blurb} (+15 koin)`, 5.5);
    }
  }
  state.prompt = currentPrompt();
}

function render() {
  const p = state.player;
  const viewW = W / state.zoom, viewH = H / state.zoom;
  const view = {
    x: Math.max(0, Math.min(WORLD.w - viewW, p.x - viewW / 2)),
    y: Math.max(0, Math.min(WORLD.h - viewH, p.y - viewH / 2)),
    w: viewW, h: viewH,
  };
  ctx.save();
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-view.x, -view.y);
  drawWorld(ctx, view, state.time, duskAmount(), questTarget());
  if (state.waypoint) {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 20 + Math.sin(state.time * 6) * 5, 0, 7); ctx.stroke();
    ctx.fillStyle = "#ff3355"; ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 8, 0, 7); ctx.fill();
  }
  if (p.vehicle !== "bike") drawBike(ctx, state.bike.x, state.bike.y, 0, "#e63946");
  const deerSpots = [[1080, 1020, 1], [1180, 1080, 4], [2120, 880, 7], [720, 1180, 2]];
  for (const [x, y, seed] of deerSpots)
    if (x > view.x - 80 && x < view.x + view.w + 80 && y > view.y - 80 && y < view.y + view.h + 80)
      drawDeer(ctx, x + Math.sin(state.time * 0.16 + seed) * 60, y, state.time, seed);
  for (const npc of NPCS) {
    const near = Math.hypot(p.x - npc.home[0], p.y - npc.home[1]) < 300;
    if (npc.home[0] > view.x - 160 && npc.home[0] < view.x + view.w + 160 &&
        npc.home[1] > view.y - 160 && npc.home[1] < view.y + view.h + 160)
      drawNpc(ctx, npc, state.time, near);
  }
  drawPlayer(ctx, p, state.time);
  drawLandmarkLabels(ctx, view, state.discovered);
  drawBirds(ctx, view, state.time);
  ctx.restore();
  // Golden-hour wash: the same valley, warmer as the festival nears.
  const dusk = duskAmount();
  if (dusk > 0) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, `rgba(255,140,60,${0.16 * dusk})`);
    grad.addColorStop(1, `rgba(40,30,90,${0.24 * dusk})`);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  }
  drawHud(ctx, W, H, state);
}

// Screenshot presets: real states of this same game, frozen mid-journey.
function applyShot(name) {
  const p = state.player;
  state.time = 42;
  if (name === "1") {
    Object.assign(p, { x: 1330, y: 1570, angle: 0.2, facing: 1, vehicle: null, carrying: "Peti Lentera", walkPhase: 2 });
    state.questIndex = 1; state.coins = 140; state.phase = 0.68; state.zoom = 0.58;
    state.discovered = new Set(["harbor", "village", "market", "bridge", "windmill"]);
    toast("Pasar Lentera ditemukan! Seratus lentera kertas menyala tiap senja.", 999);
  } else if (name === "2") {
    state.time = 38.4;
    Object.assign(p, { x: 2320, y: 2140, angle: -0.18, facing: 1, vehicle: "boat", carrying: null, walkPhase: 0 });
    state.questIndex = 2; state.coins = 180; state.phase = 0.74; state.zoom = 0.64;
    state.discovered = new Set(["harbor", "village", "market", "lighthouse"]);
    toast("Berlayar menuju Menara Suar Kala — suar harus menyala malam ini.", 999);
  } else if (name === "3") {
    Object.assign(p, { x: 2100, y: 900, angle: -0.9, facing: 1, vehicle: null, carrying: "Minyak Suar", walkPhase: 4 });
    state.questIndex = 3; state.coins = 220; state.phase = 0.3; state.zoom = 0.54;
    state.discovered = new Set(["harbor", "village", "market", "lighthouse", "bridge", "temple", "lake"]);
    toast("Kuil Batu Langit ditemukan!", 999);
  } else if (name === "4") {
    Object.assign(p, { x: 1450, y: 1620, angle: -0.6, facing: 1, vehicle: "bike", carrying: "🌿 Herbal Langit", walkPhase: 1 });
    state.questIndex = 4; state.coins = 260; state.phase = 0.6; state.zoom = 0.6;
    state.discovered = new Set(LANDMARKS.map((l) => l.id));
    state.showMap = true;
  } else return false;
  state.clockLabel = clockLabel();
  state.prompt = "";
  return true;
}
const shotMode = applyShot(new URLSearchParams(location.search).get("shot") ?? "");
if (!shotMode) toast("🌄 Selamat datang di Lembah Arunika! Ambil peti lentera di pelabuhan.", 7);

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (k === "e") interact();
  if (k === "m") state.showMap = !state.showMap;
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * W;
  const sy = ((e.clientY - rect.top) / rect.height) * H;
  const viewW = W / state.zoom, viewH = H / state.zoom;
  const camX = Math.max(0, Math.min(WORLD.w - viewW, state.player.x - viewW / 2));
  const camY = Math.max(0, Math.min(WORLD.h - viewH, state.player.y - viewH / 2));
  state.waypoint = { x: camX + sx / state.zoom, y: camY + sy / state.zoom };
  tone(740, 0.08);
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  state.zoom = Math.max(0.42, Math.min(1.15, state.zoom * (e.deltaY < 0 ? 1.09 : 0.92)));
}, { passive: false });

let last = performance.now();
function frame(now) {
  const dt = shotMode ? 0 : Math.min(0.05, (now - last) / 1000);
  last = now;
  if (dt > 0) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.getElementById("status").textContent =
  "Lembah Arunika: jelajahi pulau, ikuti rute emas, selesaikan enam tugas Festival Lentera.";
