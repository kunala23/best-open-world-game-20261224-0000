# Lembah Arunika — Open World Festival Lentera

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000) [![rank](https://make.fun/badge/best-open-world-game-20261224-0000/kunala23/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard) [![reward](https://make.fun/badge/best-open-world-game-20261224-0000/kunala23/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Game open world satu pulau lembah yang bisa dijelajahi bebas di browser desktop, sepenuhnya offline dari berkas statis di `game/`. Kamu adalah penjelajah muda yang harus menyalakan Festival Lentera sebelum malam tiba: ambil peti lentera di pelabuhan, antar ke pasar, isi minyak menara suar, petik herbal langit di kuil puncak, ambil daun teh senja, lalu nyalakan seratus lentera di Pasar Lentera.

## Dunia

Satu peta 3200×2400 dengan 9 landmark bernama — Pelabuhan Arunika, Pasar Lentera, Menara Suar Kala, Kincir Bara, Kuil Batu Langit, Danau Cermin, Jembatan Akar, Kebun Teh Senja, dan Desa Sukamaju — dihubungkan rute emas yang digambar di dunia, di minimap, dan di peta besar. Ada sungai yang hanya bisa diseberangi lewat Jembatan Akar, danau, sawah, kebun teh terasering, hutan pinus, rusa, burung, delapan penduduk desa yang bisa diajak bicara, dan siklus pagi–siang–senja–malam dengan suar berputar serta lentera menyala saat gelap.

## Cara bermain

- **WASD / tombol panah** — jalan; **Shift** — lari (stamina)
- **E** — interaksi: ambil/antar tugas, naik/turun sepeda, naik perahu layar dan berlabuh
- **Klik** — tetapkan tujuan dan berjalan otomatis ke sana
- **Roda mouse** — zoom kamera
- **M** — peta besar Lembah Arunika dengan rute dan semua landmark

Dunia bisa diseberangi dengan tiga cara: jalan kaki, sepeda (lebih cepat di darat), dan perahu layar (mengelilingi pulau lewat laut dan danau). Enam tugas berurutan memberi koin, dan menemukan tiap landmark memberi bonus.

## Menjalankan

Sajikan folder `game/` dengan server statis apa pun, atau `node serve.ts` lalu buka alamat lokal yang dicetak. Tidak ada permintaan jaringan: semua kode, gambar, dan suara digambar/dibuat prosedural di canvas dan WebAudio.

Struktur sumber: `game/src/world-data.js` (geografi, landmark, rute, tugas), `render-world.js` (terrain dan landmark), `render-actors.js` (karakter, penduduk, kendaraan), `hud.js` (minimap, kartu tugas, peta besar), `main.js` (loop, input, logika tugas). `main.ts` menyerahkan `game/` dan `screenshots/` beserta `dossier.json` memakai `vendor/makefun-game.ts` dari kit.

Lisensi MIT.
