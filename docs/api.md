# Dokumentasi API – Pengajuan Beasiswa

Base URL lokal: `http://localhost:3000/api/v1` · Format: JSON · Semua endpoint di bawah `/api/v1/` (NFR-01).

## Daftar endpoint

| Metode | Path | Deskripsi | Status |
|---|---|---|---|
| POST | `/api/v1/pengajuan` | Mahasiswa mengajukan beasiswa (FR-01) | Diimplementasikan |
| GET | `/api/v1/health` | Cek server hidup | Diimplementasikan |
| GET | `/api/v1/pengajuan/{id}` | Detail pengajuan (FR-02) | Belum (rencana) |
| GET | `/api/v1/pengajuan?status=BARU` | Daftar pengajuan + filter status (FR-02) | Belum (rencana) |
| PATCH | `/api/v1/pengajuan/{id}/verifikasi` | Verifikasi oleh admin (FR-03) | Belum (rencana) |

## POST /api/v1/pengajuan

### Body

| Field | Tipe | Aturan |
|---|---|---|
| `nim` | string | wajib, angka 4–20 digit |
| `nama` | string | wajib |
| `email` | string | wajib, format email valid |
| `ipk` | number | wajib, 0.00–4.00; minimal 3.00 bila `jenisBeasiswa` = PRESTASI |
| `semester` | integer | wajib, 1–14 |
| `jenisBeasiswa` | string | wajib, `PRESTASI` atau `KURANG_MAMPU` |
| `penghasilanOrtu` | integer | wajib, ≥ 0 (rupiah per bulan) |

Satu NIM hanya boleh punya satu pengajuan berstatus BARU atau DISETUJUI per periode (`PERIODE_AKTIF`).

### Contoh request

```bash
curl -X POST http://localhost:3000/api/v1/pengajuan \
  -H "Content-Type: application/json" \
  -d '{
    "nim": "254107060012",
    "nama": "Rizal Maulana Hakimullah",
    "email": "rizal@example.com",
    "ipk": 3.7,
    "semester": 3,
    "jenisBeasiswa": "PRESTASI",
    "penghasilanOrtu": 4000000
  }'
```

### Contoh respons sukses – `201 Created`

```json
{
  "data": {
    "id": "871fc609-d387-4302-82a5-3b05d35cb3b6",
    "nim": "254107060012",
    "nama": "Rizal Maulana Hakimullah",
    "email": "rizal@example.com",
    "ipk": 3.7,
    "semester": 3,
    "jenisBeasiswa": "PRESTASI",
    "penghasilanOrtu": 4000000,
    "periode": "2026-GANJIL",
    "status": "BARU",
    "dibuatPada": "2026-12-01T06:40:56.496Z",
    "diverifikasiPada": null,
    "alasanPenolakan": null
  }
}
```

### Contoh respons error

`400 Bad Request` – input tidak valid (nilai yang salah tidak ikut dikembalikan):

```json
{
  "error": {
    "code": "VALIDASI_GAGAL",
    "message": "Data yang dikirim tidak valid",
    "details": [
      { "field": "email", "message": "format email tidak valid" },
      { "field": "semester", "message": "harus di antara 1 dan 14" }
    ],
    "traceId": "510e1676-d4bd-4826-b5af-4ceded20c1e8"
  }
}
```

`422 Unprocessable Entity` – IPK di bawah 3.00 untuk PRESTASI:

```json
{
  "error": {
    "code": "ATURAN_BISNIS_DILANGGAR",
    "message": "IPK minimal 3.00 untuk beasiswa PRESTASI",
    "details": [{ "field": "ipk", "message": "minimal 3.00 untuk jenis PRESTASI" }],
    "traceId": "7b58f46f-5bc7-428f-8552-dd43d2d83881"
  }
}
```

`409 Conflict` – NIM sudah punya pengajuan aktif:

```json
{
  "error": {
    "code": "DUPLIKAT",
    "message": "NIM sudah memiliki pengajuan BARU atau DISETUJUI pada periode ini",
    "traceId": "2860bc2c-aaac-40c1-bbe9-a3ed079e9df2"
  }
}
```

## Daftar kode error

| HTTP | `error.code` | Kapan terjadi |
|---|---|---|
| 201 | – | Pengajuan berhasil dibuat |
| 400 | `VALIDASI_GAGAL` | Field kosong, tipe salah, email tidak valid, ipk/semester di luar rentang, jenis beasiswa tidak dikenal, penghasilan negatif |
| 400 | `JSON_TIDAK_VALID` | Body bukan JSON yang valid |
| 404 | `TIDAK_DITEMUKAN` | Endpoint tidak ada |
| 409 | `DUPLIKAT` | NIM sudah punya pengajuan BARU/DISETUJUI pada periode yang sama |
| 413 | `BODY_TERLALU_BESAR` | Body lebih dari 10 KB |
| 422 | `ATURAN_BISNIS_DILANGGAR` | Data sah tetapi melanggar aturan (ipk < 3.00 untuk PRESTASI) |
| 500 | `KESALAHAN_SERVER` | Kesalahan tak terduga; pesan umum, detail hanya di log |

Setiap respons membawa header `x-trace-id`; nilai yang sama ada di `error.traceId` dan di log server.
