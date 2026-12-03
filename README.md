# Pengajuan Beasiswa – Backend (FR-01)

![CI](https://github.com/hiijuneee13/pengajuan-beasiswa/actions/workflows/ci.yml/badge.svg)

Implementasi **FR-01 – Mahasiswa mengajukan beasiswa** dari SRS mini "Sistem Pengajuan Beasiswa".
Tugas RPL Pertemuan 14 (Implementasi) · Rizal Maulana Hakimullah · NIM 254107060012 · SIB 2F · Politeknik Negeri Malang.

Repositori: <https://github.com/hiijuneee13/pengajuan-beasiswa>

## Teknologi
Node.js (LTS, minimal 20) · Express 4 · SQLite (`better-sqlite3`) · Jest + Supertest · ESLint 8 + Prettier · GitHub Actions

## Cara menjalankan (setelah zip diekstrak)

```bash
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env
npm run lint
npm test
npm start                # server di http://localhost:3000
```

Opsional: `npm run seed` mengisi 2 data contoh; `npm run package` membuat folder `dist/` dan paket `.tgz`.

Coba cepat:

```bash
curl http://localhost:3000/api/v1/health
curl -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" \
  -d '{"nim":"254107060012","nama":"Rizal","email":"rizal@example.com","ipk":3.7,"semester":3,"jenisBeasiswa":"PRESTASI","penghasilanOrtu":4000000}'
```

## Struktur proyek

```
pengajuan-beasiswa/
├── .github/workflows/ci.yml      pipeline CI: lint -> test -> build
├── configs/                      konfigurasi per lingkungan (development/staging/production)
├── docs/                         API, traceability, laporan uji & analisis, panduan demo/GitHub
├── scripts/                      build.js, git-workflow.sh
├── src/
│   ├── main/
│   │   ├── controllers/          terjemah HTTP <-> service
│   │   ├── services/             aturan bisnis
│   │   ├── repositories/         antarmuka + implementasi SQLite & InMemory + Factory
│   │   ├── routes/               definisi endpoint /api/v1
│   │   ├── middleware/           trace ID + log request, error handler
│   │   ├── utils/                validators, errors, logger
│   │   ├── db/                   migrasi SQL, runner migrasi, seed
│   │   ├── app.js                rakit aplikasi Express
│   │   └── server.js             titik masuk (listen)
│   └── test/                     unit test Jest
├── .env.example  .eslintrc  .prettierrc  jest.config.js  package.json
```

## Keputusan desain (untuk demo)

| Keputusan | Alasan singkat |
|---|---|
| Controller / Service / Repository dipisah | Controller hanya urus HTTP, service berisi aturan bisnis, repository urus data; masing-masing bisa diuji dan diubah sendiri. |
| Repository berupa antarmuka dengan 2 implementasi | Test memakai InMemory (cepat, tanpa file DB), produksi memakai SQLite; service tidak berubah. |
| Factory (`repositoryFactory.js`) | Pemilihan implementasi lewat `DB_DRIVER` terkumpul di satu tempat. |
| Validasi (400) dipisah dari aturan bisnis (422) | Data yang formatnya salah berbeda dari data sah yang tidak memenuhi syarat beasiswa. |
| Unique index parsial `(nim, periode) WHERE status IN ('BARU','DISETUJUI')` | Pengaman di database kalau dua request bersamaan lolos pemeriksaan di service; DITOLAK tidak ikut dihitung. |
| Migrasi SQL bernomor | Skema berubah lewat file yang tercatat, bukan edit manual. |
| Logger menyamarkan field sensitif otomatis | NFR-02 berlaku di mana pun log ditulis, termasuk bila ada yang lupa menyaring. |
| Error handler terpusat + trace ID | Kode HTTP konsisten, pesan aman, dan satu kejadian bisa dilacak di log. |
| Nilai yang salah tidak dikembalikan di `details` | Email/penghasilan tidak bocor lewat pesan error. |
| Kolom `diverifikasi_pada`, `alasan_penolakan` sudah ada | FR-03 nanti tidak butuh perubahan skema. |

## Menambah FR-02 dan FR-03 (extensibility)

- **FR-02:** tambah `findById()` dan `findAll({ status })` di repository, method baca di service, route GET di `pengajuanRoutes.js` (sudah ada komentar penanda), dan handler di controller.
- **FR-03:** tambah `PATCH /api/v1/pengajuan/:id/verifikasi`, method `verifikasi()` di service (hanya status BARU, alasan wajib bila DITOLAK), dan `updateStatus()` di repository.

## Git & CI

GitFlow sederhana: `feature/*` → PR → `develop` → rilis ke `main` (tag). Format commit: `feat: ... (#FR-01)`.
CI (`.github/workflows/ci.yml`) berjalan pada push dan pull request, mengunggah laporan uji dan artefak build.
Langkah GitHub lengkap: `docs/panduan-github.md`. Dokumen lain: `docs/api.md`, `docs/traceability.md`, `docs/panduan-demo.md`.
