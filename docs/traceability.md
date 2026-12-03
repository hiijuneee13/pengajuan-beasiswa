# Traceability: Requirement → Endpoint → Kelas/Fungsi → Test

| Requirement | Endpoint | Kelas / fungsi | Test case |
|---|---|---|---|
| FR-01 – semua field wajib diisi | `POST /api/v1/pengajuan` | `validatePengajuan()` (`utils/validators.js`) → `PengajuanService.create()` | `pengajuanService.test.js` › "menolak semua field kosong…"; `api.test.js` › "400: input tidak valid…" |
| FR-01 – email valid | idem | `validatePengajuan()` | › "menolak email tanpa @" |
| FR-01 – ipk 0.00–4.00 | idem | `validatePengajuan()` | › "menolak ipk di atas 4.00", "ipk negatif", "menerima nilai batas ipk 0.00 dan 4.00" |
| FR-01 – semester 1–14 | idem | `validatePengajuan()` | › "menolak semester 0 / 15", "…semester 1 dan 14" |
| FR-01 – jenisBeasiswa PRESTASI/KURANG_MAMPU | idem | `validatePengajuan()` | › "menolak jenis beasiswa tidak dikenal" |
| FR-01 – ipk ≥ 3.00 untuk PRESTASI | idem | `PengajuanService.create()` → `BusinessRuleError` | › "menolak PRESTASI dengan ipk 2.99", "menerima … tepat 3.00", "menerima KURANG_MAMPU walaupun ipk di bawah 3.00"; `api.test.js` › "422…" |
| FR-01 – 1 NIM 1 pengajuan BARU/DISETUJUI per periode | idem | `PengajuanService.create()` + `PengajuanRepository.findAktifByNim()` + unique index `ux_pengajuan_aktif` | › "menolak NIM … BARU", "…DISETUJUI", "mengizinkan … DITOLAK", "…periode berbeda"; `repository.test.js` › kontrak repository; `api.test.js` › "409…" |
| FR-01 – output id unik, status awal BARU, waktu dibuat | idem | `PengajuanService.create()` → `repository.save()` | › "menyimpan pengajuan dengan id, status BARU, dan waktu dibuat"; `api.test.js` › "201…" |
| NFR-01 – endpoint `/api/v1/`, format JSON | semua | `routes/index.js`, `app.js` (`express.json`) | `api.test.js` (seluruh path memakai `/api/v1/`, respons JSON) |
| NFR-02 – data sensitif tidak di log | semua | `utils/logger.js` (`redact`), `middleware/requestContext.js`, `errorHandler.js` | `pengajuanService.test.js` › "logging (NFR-02)"; `api.test.js` › "log request tidak memuat email…"; `logger.test.js` |
| NFR-03 – unit test ≥ 3 kasus per fitur | – | `src/test/` | 40 test, 4 suite (lihat `docs/laporan-uji.txt`) |

## Status code ke sumber error

| Kode | Sumber |
|---|---|
| 400 | `ValidationError` (service), `JSON_TIDAK_VALID` (errorHandler) |
| 404 | `NotFoundError` (notFoundHandler) |
| 409 | `ConflictError` (service / repository) |
| 422 | `BusinessRuleError` (service) |
