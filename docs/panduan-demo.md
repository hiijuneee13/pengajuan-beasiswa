# Panduan Demo (5 Menit)

Persiapan sebelum demo (lakukan di luar waktu 5 menit):

```bash
npm install && cp .env.example .env
npm start            # biarkan jalan di terminal 1; pakai terminal 2 untuk perintah lain
```

> Di Windows, jalankan perintah `curl` dari **Git Bash** (bukan PowerShell, yang mengartikan `curl` sebagai perintah lain).
> Siapkan juga tab browser: repo GitHub → tab **Pull requests** dan tab **Actions**.

## 1. Skrip demo per menit

| Menit | Yang ditunjukkan | Yang diketik / dibuka | Yang dikatakan |
|---|---|---|---|
| 0:00–1:00 | Konteks dan struktur proyek | Buka README di GitHub atau `ls src/main` | "Saya mengimplementasikan FR-01 (mengajukan beasiswa). Strukturnya mengikuti materi: `src/main`, `src/test`, `configs`, `scripts`, `docs`. Alur Git-nya feature → develop → main." |
| 1:00–2:00 | Lapisan kode | Buka `pengajuanController.js`, `pengajuanService.js`, `pengajuanRepository.js`, `repositoryFactory.js` | "Controller hanya HTTP, service berisi aturan bisnis, repository adalah antarmuka dengan implementasi SQLite dan InMemory yang dipilih Factory lewat `DB_DRIVER`." |
| 2:00–3:00 | Lint dan unit test | `npm run lint` lalu `npm test` | "Lint dan format lulus. 40 test lulus, polanya Arrange-Act-Assert dan memakai InMemoryRepo, jadi cepat dan tidak butuh database." |
| 3:00–4:15 | API berjalan (4 skenario) | Perintah curl di bawah | "Data valid 201 status BARU; email salah 400; PRESTASI ipk 2.5 422; NIM sama 409. Perhatikan log server: JSON, ada trace ID, dan tidak ada email atau penghasilan." |
| 4:15–5:00 | CI dan PR | Tab Actions (lint → test → build hijau, tunjukkan artefak) lalu tab Pull requests | "Setiap push dan PR menjalankan pipeline lint, test, build, dan mengunggah laporan uji serta artefak build. PR ke develop memakai template yang memuat tujuan, perubahan, cara uji, dan tautan FR-01." |

## 2. Perintah curl untuk demo

```bash
# (a) 201 – data valid
curl -s -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" \
  -d '{"nim":"254107060012","nama":"Rizal Maulana","email":"rizal@example.com","ipk":3.7,"semester":3,"jenisBeasiswa":"PRESTASI","penghasilanOrtu":4000000}'

# (b) 400 – email tidak valid dan semester di luar rentang
curl -s -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" \
  -d '{"nim":"254107060013","nama":"Budi","email":"budi.example.com","ipk":3.5,"semester":15,"jenisBeasiswa":"PRESTASI","penghasilanOrtu":1000000}'

# (c) 422 – PRESTASI dengan ipk di bawah 3.00
curl -s -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" \
  -d '{"nim":"254107060014","nama":"Sari","email":"sari@example.com","ipk":2.5,"semester":3,"jenisBeasiswa":"PRESTASI","penghasilanOrtu":1000000}'

# (d) 409 – NIM yang sama diajukan lagi (ulangi perintah (a))
curl -s -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" \
  -d '{"nim":"254107060012","nama":"Rizal Maulana","email":"rizal@example.com","ipk":3.7,"semester":3,"jenisBeasiswa":"PRESTASI","penghasilanOrtu":4000000}'
```

Jika demo diulang, hapus data lama dulu: hentikan server, `rm data/pengajuan.dev.db*`, jalankan lagi.

## 3. Lima pertanyaan yang mungkin diajukan dosen

1. **Mengapa repository dibuat sebagai antarmuka dengan dua implementasi?**
   Supaya service tidak bergantung pada database tertentu. Test memakai InMemory (cepat, tanpa file), aplikasi memakai SQLite, dan kalau nanti pindah ke PostgreSQL cukup menambah satu implementasi tanpa mengubah service. Itu pola Repository dari materi.

2. **Apa beda 400, 422, dan 409 di API ini?**
   400 artinya bentuk datanya salah (kosong, email tidak valid, di luar rentang). 422 artinya datanya sah tetapi melanggar aturan bisnis (IPK < 3.00 untuk PRESTASI). 409 artinya bentrok dengan data yang sudah ada (NIM sudah punya pengajuan BARU/DISETUJUI). Pemisahan ini membuat pesan error lebih jelas bagi pemakai API.

3. **Bagaimana NFR-02 (data sensitif tidak boleh di log) dijamin?**
   Ada dua lapis. Kode hanya mencatat id dan atribut non-sensitif, dan logger menyamarkan field seperti email, penghasilanOrtu, nim, dan nama otomatis. Selain itu ada test yang memeriksa seluruh keluaran log tidak mengandung email atau penghasilan, termasuk dari query string dan input yang salah.

4. **Bagaimana jika dua request dengan NIM sama masuk bersamaan?**
   Pemeriksaan di service bisa lolos untuk keduanya. Karena itu ada unique index parsial `(nim, periode)` untuk status BARU/DISETUJUI di database. Request kedua ditolak database, lalu repository mengubahnya menjadi `ConflictError` (409).

5. **Mengapa urutan CI-nya lint → test → build?**
   Dari yang paling murah dan cepat gagal ke yang paling mahal. Kalau gaya atau kesalahan statis saja sudah gagal, test tidak perlu jalan; kalau test gagal, build tidak dibuat. Artefak build hanya dihasilkan dari kode yang sudah lulus semua pemeriksaan, dan laporan uji tetap diunggah walau test gagal (`if: always()`).

## 4. Checklist akhir sebelum dikumpulkan

(Mengacu pada checklist kriteria di `docs/laporan-analisis.md`.)

**Struktur & lingkungan**
- [ ] Folder `src/main`, `src/test`, `configs/`, `scripts/`, `docs/` ada
- [ ] Hanya `.env.example` yang ada di repo, `.env` tidak ikut ter-commit (`git ls-files | grep env`)
- [ ] `npm run lint` lulus (ESLint + Prettier)

**Kode**
- [ ] Controller / Service / Repository terpisah; repository + Factory dapat dijelaskan
- [ ] Migrasi dan unique index terlihat di `src/main/db/migrations`

**API & error**
- [ ] Semua endpoint di bawah `/api/v1/`, respons JSON
- [ ] Demo menunjukkan 201, 400, 422, 409, dan log tanpa data sensitif

**Uji & CI**
- [ ] `npm test` lulus (40 test, ≥ 3 kasus untuk FR-01)
- [ ] Tab Actions hijau (lint → test → build) dan artefak terunggah

**Git & proses**
- [ ] Branch `main`, `develop`, `feature/pengajuan-beasiswa` ada di GitHub
- [ ] Minimal 4 commit bermakna berformat `feat: ... (#FR-01)` (`git log --oneline`)
- [ ] PR ke `develop` terbuka dengan isi dari `docs/PULL_REQUEST_TEMPLATE.md`

**Dokumentasi**
- [ ] `docs/api.md`, `docs/traceability.md`, `docs/laporan-uji.txt`, `docs/laporan-analisis.md` ada
- [ ] Siap menjawab 5 pertanyaan di atas dan menjelaskan tabel keputusan desain di README
