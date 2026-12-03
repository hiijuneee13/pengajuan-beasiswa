## Tujuan
Mengimplementasikan **FR-01 – Mahasiswa mengajukan beasiswa** pada modul Pengajuan Beasiswa
(`POST /api/v1/pengajuan`).

## Perubahan
- Validasi input (field wajib, email, rentang ipk dan semester, jenis beasiswa)
- Aturan bisnis: ipk minimal 3.00 untuk PRESTASI; satu NIM satu pengajuan BARU/DISETUJUI per periode
- Pola Controller → Service → Repository (implementasi SQLite dan InMemory, dipilih lewat Factory)
- Migrasi skema `001_create_pengajuan.sql`
- Error handling terpusat (400, 404, 409, 422, 500) dan log JSON tanpa data sensitif
- Unit test (40 kasus, pola Arrange-Act-Assert), pipeline CI, dan dokumentasi API

## Cara uji
```bash
npm install
cp .env.example .env
npm run lint
npm test
npm start        # lalu coba contoh curl di docs/api.md
```

## Checklist
- [x] Lint dan format lulus (`npm run lint`)
- [x] Unit test lulus, minimal 3 kasus per fitur (`npm test`)
- [x] Build dan package berhasil (`npm run package`)
- [x] Tidak ada secret atau file `.env` di repositori
- [x] Log tidak memuat email maupun penghasilan (NFR-02)
- [x] Dokumentasi API diperbarui (`docs/api.md`)
- [x] Traceability diperbarui (`docs/traceability.md`)

## Tautan requirement
- FR-01 – lihat `docs/traceability.md`
- NFR-01, NFR-02, NFR-03
