# Enterprise Engineering Academy

Web belajar pribadi untuk kurikulum **Enterprise Software Engineering** 12 bulan (48 minggu, 480 jam).
Setiap minggu terdiri dari 4 sesi: Studi Kasus → Teori & Mekanisme → Eksperimen → Assessment (lulus ≥ 80).

## Menjalankan

```bash
npm install
npm run dev
```

## Struktur

- `src/data/curriculum.js` — fase, modul bulanan, sesi, referensi
- `src/data/weeks/mXX.js` — materi per minggu (analogi, studi kasus, teori, diagram, eksperimen, quiz)
- `src/components/sims/` — simulasi interaktif (Big O, race condition, cache, latency, idempotency, circuit breaker)
- `src/store/progress.jsx` — progress, quiz, catatan, dan jurnal belajar (localStorage; export/import JSON di halaman Jurnal)
