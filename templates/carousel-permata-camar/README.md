# Templat Carousel 2 Gambar – Permata Camar

Templat poster carousel **saiz 2x2 (segi empat sama)** dengan ruang gambar ikut saiz TikTok 9:16 (1080×1920) atau 16:9, 2 gambar setiap slaid **tanpa bingkai**, untuk Kompleks Anak Yatim Permata Camar.
**Reka bentuk dikunci** — lihat skill `.claude/skills/carousel-permata-camar/SKILL.md`.

| Fail | Fungsi |
|---|---|
| `index.html` | Editor dalam pelayar: muat naik pukal, 12 susun atur, seret/zum, eksport PNG 3840px (4K) |
| `engine.js` | Enjin lukisan kanvas (reka bentuk tetap, tanpa bingkai) |
| `config.js` | Laman web + media sosial (FB, IG, TikTok; YouTube sedia tapi dimatikan) |
| `render.mjs` | Jana PNG terus dari fail gambar (Node + Playwright) |
| `contoh-projek.json` | Contoh projek untuk `render.mjs` |
| `aset/` | Logo CAMAR, khat Jawi marun (vektor), fon Poppins & Playfair Display (OFL) |

```bash
node render.mjs --auto a.jpg b.jpg c.jpg d.jpg --out output
```

Kualiti: eksport lalai 3840×3840 (4K); pilihan 2560 / 1920. Dalam ruang 9:16 / 16:9, gambar 1080×1920 atau
1920×1080 masuk penuh (tak dipotong) dan dibesarkan ~1.2–1.35× sahaja pada 4K (sistem papar nilainya).
Ikon jenama: Simple Icons (CC0). Fon: Google Fonts (SIL OFL).
