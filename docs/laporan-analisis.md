# Laporan Analisis – RPL Pertemuan 14: Implementasi

Rizal Maulana Hakimullah · NIM 254107060012 · SIB 2F · Politeknik Negeri Malang

## Tahap 1 – Analisis Materi

### 1. Ringkasan per topik

| Topik | Ringkasan |
|---|---|
| Pipeline artefak | SRS → Desain Arsitektur → Desain Detail → Implementasi → Uji Unit → Build & Package. Tiap tahap menghasilkan artefak yang dapat dilacak ke requirement. |
| Setup lingkungan & dependensi | Runtime versi LTS, dependency manager (npm), konfigurasi dan secret di `.env` terpisah dari kode, formatter dan linter aktif, Docker opsional. |
| Struktur proyek backend | `src/main` (kode), `src/test` (unit test), `configs/` (dev/staging/prod), `scripts/` (automasi), `docs/` (dokumentasi & API spec). |
| Standar koding & konvensi | Penamaan konsisten, gaya diatur formatter (Prettier), komentar menjelaskan *mengapa*, pesan commit ringkas dengan ID issue. |
| GitFlow sederhana | `main` untuk rilis (tag), `develop` untuk integrasi, `feature/*` untuk fitur. |
| Alur Branch → PR → Merge | Buat branch fitur, coding dan commit, cek build; gagal → perbaiki dan commit; lulus → PR, review, merge. |
| Pola desain | Repository (abstraksi akses data), Factory (membuat objek kompleks, kurangi coupling konstruktor), Controller/Service (pisah presentasi dan logika). |
| ORM & migrasi | Mapping entity/repository, skema lewat migration tool, seed data untuk dev/testing, integritas lewat constraint, indeks, foreign key. |
| Kontrak API REST | Endpoint berversi `/api/v1/...`, metode HTTP sesuai fungsi, filter lewat query string, didokumentasikan. |
| Error handling & logging | Exception dipetakan ke kode HTTP konsisten dengan pesan aman; log JSON berlevel; trace ID; tanpa data sensitif. |
| Unit test (AAA) | Arrange (siapkan dependensi tiruan seperti InMemoryRepo), Act (satu aksi), Assert (verifikasi). |
| Pipeline CI | Lint → Unit Test → Build → Package → Publish; trigger push/PR; hasil artefak build dan laporan uji. |
| Deployment | Dev → Staging → Prod; promosi lewat tag, verifikasi di Staging, catat versi dan changelog. |

### 2. Checklist kriteria penilaian

**Struktur & lingkungan**
- [ ] Struktur folder sesuai materi
- [ ] Konfigurasi lewat `.env`; hanya `.env.example` di repo
- [ ] ESLint dan Prettier terpasang dan dijalankan

**Kode**
- [ ] Penamaan konsisten; komentar menjelaskan *mengapa*
- [ ] Controller / Service / Repository terpisah
- [ ] Repository berupa antarmuka (SQLite + InMemory) dengan Factory
- [ ] Skema via migrasi dengan constraint dan indeks

**API & error**
- [ ] Kontrak REST `/api/v1/`, JSON
- [ ] Kode HTTP konsisten (201, 400, 404, 409, 422), pesan error aman
- [ ] Log JSON terstruktur tanpa data sensitif

**Uji & CI**
- [ ] Unit test ≥ 3 kasus per fitur, pola AAA, InMemoryRepo
- [ ] CI lint → test → build, trigger push dan PR, artefak build dan laporan uji
- [ ] Lint dan test benar-benar dijalankan, hasil disimpan

**Git & proses**
- [ ] Branch `main`, `develop`, `feature/pengajuan-beasiswa`
- [ ] ≥ 4 commit bermakna berformat `feat: ... (#ID)`
- [ ] PR ke develop dengan template

**Dokumentasi**
- [ ] `docs/api.md`, `docs/traceability.md`, panduan demo

### 3. Hubungan antartopik

Requirement di SRS (FR-01, NFR-01 s.d. NFR-03) menjadi titik awal. Desain arsitektur memecahnya menjadi Controller → Service → Repository, dan pola Repository serta Factory membuat lapisan data dapat diganti sehingga service diuji dengan InMemoryRepo. Implementasi dikerjakan di `feature/*` dengan standar kode dan commit yang menyebut ID requirement, lalu masuk lewat PR dan code review ke `develop`. Unit test AAA memverifikasi aturan FR-01, dan CI (lint → test → build) menjalankan semua pemeriksaan itu otomatis serta menghasilkan artefak. Setelah artefak lulus, rilis dipromosikan lewat tag dari Dev ke Staging ke Prod. Dengan begitu setiap bagian kode dapat ditelusuri ke requirement asalnya lewat `docs/traceability.md`, commit, test case, dan artefak rilis.

## Tahap 2 – Analisis Tugas

### 1. Deliverable

| # | Deliverable | Wujud |
|---|---|---|
| 1 | Satu fitur SRS di branch `feature/*` | `feature/pengajuan-beasiswa` (FR-01) |
| 2 | Unit test ≥ 3 kasus | `src/test/` (Jest, AAA, InMemoryRepo) |
| 3 | CI dasar lint + test + build | `.github/workflows/ci.yml` |
| 4 | Dokumentasi API | `docs/api.md` |
| 5 | Pull Request | `docs/PULL_REQUEST_TEMPLATE.md` + `scripts/git-workflow.sh` |
| 6 | Demo 5 menit | `docs/panduan-demo.md` |

### 2. Mengapa FR-01

- Satu-satunya fitur yang menulis data, sehingga membangun semua lapisan sekaligus: routing, validasi, service, repository, database, error handling.
- Aturannya kaya dan mudah diuji (validasi, batas IPK, duplikat), cocok untuk tiga kasus uji yang diminta.
- FR-02 dan FR-03 bergantung pada data yang dibuat FR-01.

**Extensibility.** FR-02: tambah `findById()`/`findAll({status})` di repository, method baca di service, route GET, dan handler di controller. FR-03: tambah `PATCH /api/v1/pengajuan/:id/verifikasi`, `verifikasi()` di service (hanya BARU, alasan wajib saat DITOLAK), dan `updateStatus()` di repository. Kolom `diverifikasi_pada` dan `alasan_penolakan` sudah ada di migrasi awal, jadi skema tidak berubah.

### 3. Asumsi (disetujui)

1. Level pemula; Node.js ≥ 20 (CI Node 22); `better-sqlite3`; ESLint 8 dengan `.eslintrc`.
2. Tanpa ORM penuh: migrasi SQL bernomor + runner sendiri + seed.
3. "Build" = menyalin `src/main` dan `configs` ke `dist/` + `BUILD_INFO.json` + smoke test; `npm run package` menambah `.tgz`.
4. Repository = kelas dasar abstrak; Factory memilih implementasi dari `DB_DRIVER`.
5. Kode HTTP: 201 sukses; 400 validasi bentuk data; 422 aturan bisnis (ipk < 3.00 untuk PRESTASI); 409 duplikat; 404 route tidak ada.
6. Periode dari konfigurasi `PERIODE_AKTIF`; pengajuan DITOLAK tidak menghalangi pengajuan baru.
7. `nim` string angka 4–20 digit; `penghasilanOrtu` bilangan bulat ≥ 0; `id` UUID; waktu ISO 8601 UTC.
8. Aturan duplikat dijaga dua lapis: service dan unique index parsial.
9. Endpoint: `POST /api/v1/pengajuan` dan `GET /api/v1/health`; tanpa autentikasi.
10. Log tidak memuat email, penghasilan, NIM, maupun nama; respons API boleh memuat data kiriman pengguna.
11. Commit memakai identitas git milik pengguna; skrip tidak melakukan push otomatis tanpa dijalankan pengguna dan tidak memakai token; format commit `feat: ... (#FR-01)`.
