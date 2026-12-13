# Templat Carousel 2 Gambar – Permata Camar

Templat poster carousel **saiz 2x2 (1:1), 4:5 dan TikTok 9:16 (1080×1920)**, 2 gambar setiap slaid **tanpa bingkai**, untuk Kompleks Anak Yatim Permata Camar.
**Reka bentuk dikunci** — lihat skill `.claude/skills/carousel-permata-camar/SKILL.md`.

| Fail | Fungsi |
|---|---|
| `index.html` | Editor dalam pelayar: muat naik pukal, 7 susun atur, seret/zum, eksport PNG 3840px (4K) |
| `engine.js` | Enjin lukisan kanvas (reka bentuk tetap, tanpa bingkai) |
| `config.js` | Laman web + media sosial (FB, IG, TikTok; YouTube sedia tapi dimatikan) |
| `render.mjs` | Jana PNG terus dari fail gambar (Node + Playwright) |
| `contoh-projek.json` | Contoh projek untuk `render.mjs` |
| `aset/` | Logo CAMAR, khat Jawi marun (vektor), fon Poppins & Playfair Display (OFL) |

```bash
node render.mjs --auto a.jpg b.jpg c.jpg d.jpg --out output
```

Kualiti: eksport ikut sisi panjang, lalai 3840 (4K): 1:1 → 3840×3840, 4:5 → 3072×3840, 9:16 → 2160×3840.
Nota jujur: gambar 1920px dalam kanvas 3840 akan **dibesarkan ~1.6–1.9×** (sistem papar nilainya).
Pada eksport 2160px, gambar 1920px kekal pada piksel asli (tiada pembesaran). Instagram/Facebook
papar pada 1080px, jadi kedua-duanya kelihatan tajam. Untuk 4K piksel asli penuh, guna gambar ≥ 3500px.
Ikon jenama: Simple Icons (CC0). Fon: Google Fonts (SIL OFL).
