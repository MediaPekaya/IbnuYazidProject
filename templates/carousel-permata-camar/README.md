# Templat Carousel 2 Gambar – Permata Camar

Templat poster carousel (2 gambar setiap slaid) untuk Kompleks Anak Yatim Permata Camar.
**Reka bentuk dikunci** — lihat skill `.claude/skills/carousel-permata-camar/SKILL.md`.

| Fail | Fungsi |
|---|---|
| `index.html` | Editor dalam pelayar: muat naik pukal, 8 susun atur, seret/zum, eksport PNG 2160px |
| `engine.js` | Enjin lukisan kanvas (reka bentuk tetap) |
| `config.js` | Laman web + media sosial (FB, IG, TikTok; YouTube sedia tapi dimatikan) |
| `render.mjs` | Jana PNG terus dari fail gambar (Node + Playwright) |
| `contoh-projek.json` | Contoh projek untuk `render.mjs` |
| `aset/` | Logo CAMAR, fon Poppins & Playfair Display (OFL) |

```bash
node render.mjs --auto a.jpg b.jpg c.jpg d.jpg --out output
```

Kualiti: eksport lalai 2160×2700 (4:5) atau 2160×2160 (1:1). Gambar 1920px dimuat tanpa regangan
dalam kebanyakan susun atur; sistem beri amaran jika gambar terpaksa diregang.
Ikon jenama: Simple Icons (CC0). Fon: Google Fonts (SIL OFL).
