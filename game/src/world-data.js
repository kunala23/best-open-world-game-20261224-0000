// Arunika Vale: the hand-placed geography of one island valley.
// Coordinates are world pixels; the island is 3200 by 2400 and every
// landmark, road and quest stop below sits on that single map.
export const WORLD = { w: 3200, h: 2400 };

export const LANDMARKS = [
  { id: "harbor", name: "Pelabuhan Arunika", x: 430, y: 1830, icon: "⚓", kind: "harbor",
    blurb: "Perahu layar dan peti rempah dari seberang laut." },
  { id: "market", name: "Pasar Lentera", x: 1450, y: 1620, icon: "🏮", kind: "market",
    blurb: "Seratus lentera kertas menyala tiap senja." },
  { id: "lighthouse", name: "Menara Suar Kala", x: 2620, y: 1980, icon: "🗼", kind: "lighthouse",
    blurb: "Suarnya memandu perahu pulang sejak seratus tahun lalu." },
  { id: "windmill", name: "Kincir Bara", x: 760, y: 760, icon: "🌾", kind: "windmill",
    blurb: "Menggiling gandum untuk seluruh lembah." },
  { id: "temple", name: "Kuil Batu Langit", x: 2380, y: 520, icon: "⛩", kind: "temple",
    blurb: "Tangga batu menuju taman herbal di puncak." },
  { id: "lake", name: "Danau Cermin", x: 1500, y: 620, icon: "💧", kind: "lake",
    blurb: "Airnya memantulkan gunung saat pagi tenang." },
  { id: "bridge", name: "Jembatan Akar", x: 1780, y: 1180, icon: "🌉", kind: "bridge",
    blurb: "Akar beringin tua dianyam menyeberangi sungai." },
  { id: "tea", name: "Kebun Teh Senja", x: 2560, y: 1220, icon: "🍃", kind: "tea",
    blurb: "Terasering hijau menghadap matahari terbenam." },
  { id: "village", name: "Desa Sukamaju", x: 980, y: 1320, icon: "🏡", kind: "village",
    blurb: "Rumah-rumah beratap rumbia di tepi sawah." },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// The golden route: the road network the quest chain walks, in order.
export const ROUTE = [
  [430, 1830], [760, 1700], [980, 1500], [1200, 1580], [1450, 1620],
  [1580, 1450], [1660, 1280], [1780, 1180], [2050, 1080], [2380, 760], [2380, 520],
  [2560, 900], [2560, 1220], [2620, 1600], [2620, 1980],
  [2350, 1880], [2100, 1820], [1850, 1900], [1600, 1820], [1450, 1620],
];

// Branch roads to places the main route only passes near.
export const BRANCHES = [
  [[980, 1320], [900, 1050], [760, 760]],
  [[1450, 1620], [1500, 1200], [1500, 900], [1500, 620]],
  [[430, 1830], [520, 1500], [700, 1380], [980, 1320]],
  [[2380, 520], [2050, 520], [1750, 560], [1500, 620]],
];

// One festival, seven errands: carry, fetch, light, return.
export const QUESTS = [
  { at: "harbor", title: "Ambil peti lentera", item: "📦 Peti Lentera",
    text: "Kapten Sari menunggu di Pelabuhan Arunika. Ambil peti lentera untuk festival.",
    done: "Peti lentera di tanganmu. Pasar Lentera menunggu di timur." },
  { at: "market", title: "Antar peti ke Pasar Lentera", item: null,
    text: "Bawa peti lentera ke Pasar Lentera, ikuti rute emas di peta.",
    done: "Peti diterima! Tapi minyak suar habis — menara harus menyala malam ini." },
  { at: "lighthouse", title: "Isi minyak Menara Suar Kala", item: "🛢 Minyak Suar",
    text: "Naik sepeda atau berlayar ke Menara Suar Kala di tenggara, isi minyaknya.",
    done: "Suar menyala. Sekarang herbal langit untuk upacara pembuka." },
  { at: "temple", title: "Petik herbal di Kuil Batu Langit", item: "🌿 Herbal Langit",
    text: "Seberangi Jembatan Akar, daki ke Kuil Batu Langit, petik herbal di taman puncak.",
    done: "Herbal langit terkumpul. Teh senja jadi pelengkap terakhir." },
  { at: "tea", title: "Ambil daun teh senja", item: "🍃 Teh Senja",
    text: "Turun ke Kebun Teh Senja dan ambil seikat daun teh terbaik.",
    done: "Semua bahan lengkap. Kembali ke Pasar Lentera sebelum gelap!" },
  { at: "market", title: "Nyalakan Festival Lentera", item: null,
    text: "Kembali ke Pasar Lentera dan nyalakan seratus lentera festival.",
    done: "Festival Lentera menyala! Seluruh lembah Arunika berterima kasih." },
];

// Deterministic value noise so every visit grows the same island.
function hash(ix, iy) {
  let n = (ix * 374761393 + iy * 668265263) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// Height 0..1: an island dome, a northern lake bowl, a river carve,
// and a mountain shoulder under the temple in the north-east.
export function heightAt(x, y) {
  const nx = (x - 1600) / 1500, ny = (y - 1200) / 1120;
  let h = 1 - (nx * nx + ny * ny);
  h = h * 0.58 + smoothNoise(x / 420, y / 420) * 0.3 + smoothNoise(x / 130, y / 130) * 0.09;
  const lakeD = Math.hypot(x - 1500, (y - 620) * 1.25);
  if (lakeD < 385) h -= (1 - lakeD / 385) * 0.58;
  const riverX = 1780 + Math.sin(y / 380) * 130;
  const riverD = Math.abs(x - riverX);
  if (y > 700 && riverD < 92) h -= (1 - riverD / 92) * 0.58;
  const mountD = Math.hypot(x - 2450, y - 430);
  if (mountD < 620) h += (1 - mountD / 620) * 0.42;
  // Headlands: the harbour and the lighthouse stand on dry peninsulas,
  // reachable on foot, with deep water close by for the boat.
  for (const [px, py] of [[430, 1830], [2620, 1980]]) {
    const d = Math.hypot(x - px, y - py);
    if (d < 360) h += (1 - d / 360) * 0.62;
  }
  return h;
}
export const isWater = (x, y) => heightAt(x, y) < 0.30;

// Seeded scatter: trees, rocks, flowers, houses and market stalls.
export function scatter(count, seed, accept) {
  const out = [];
  let s = seed >>> 0;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const x = 120 + rnd() * (WORLD.w - 240), y = 120 + rnd() * (WORLD.h - 240);
    const h = heightAt(x, y);
    if (accept(x, y, h, rnd)) out.push({ x, y, h, r: rnd(), a: rnd() * Math.PI * 2 });
  }
  return out;
}
const clearOfLandmarks = (x, y) => LANDMARKS.every((l) => Math.hypot(x - l.x, y - l.y) > 230);
export const TREES = scatter(520, 1234567, (x, y, h, rnd) => h > 0.4 && h < 0.9 && rnd() < 0.9 && clearOfLandmarks(x, y));
export const PINES = scatter(180, 7654321, (x, y, h) => h > 0.66 && clearOfLandmarks(x, y));
export const ROCKS = scatter(120, 2468135, (x, y, h) => h > 0.34 && h < 1.05);
export const FLOWERS = scatter(420, 1357924, (x, y, h) => h > 0.4 && h < 0.8);
export const REEDS = scatter(160, 987654, (x, y, h) => h > 0.24 && h < 0.36);
