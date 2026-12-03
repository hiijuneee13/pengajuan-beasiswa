-- FR-01: tabel pengajuan beasiswa.
-- Kolom diverifikasi_pada dan alasan_penolakan sudah disiapkan (nullable) untuk FR-03
-- agar penambahan fitur verifikasi nanti tidak memerlukan perubahan skema.
CREATE TABLE pengajuan (
  id                TEXT PRIMARY KEY,
  nim               TEXT NOT NULL,
  nama              TEXT NOT NULL,
  email             TEXT NOT NULL,
  ipk               REAL NOT NULL CHECK (ipk >= 0 AND ipk <= 4),
  semester          INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 14),
  jenis_beasiswa    TEXT NOT NULL CHECK (jenis_beasiswa IN ('PRESTASI', 'KURANG_MAMPU')),
  penghasilan_ortu  INTEGER NOT NULL CHECK (penghasilan_ortu >= 0),
  periode           TEXT NOT NULL,
  status            TEXT NOT NULL DEFAULT 'BARU' CHECK (status IN ('BARU', 'DISETUJUI', 'DITOLAK')),
  dibuat_pada       TEXT NOT NULL,
  diverifikasi_pada TEXT,
  alasan_penolakan  TEXT
);

CREATE INDEX ix_pengajuan_status ON pengajuan (status);

-- Satu NIM hanya boleh punya satu pengajuan BARU/DISETUJUI per periode.
-- Pengajuan DITOLAK tidak ikut dihitung sehingga mahasiswa boleh mengajukan lagi.
CREATE UNIQUE INDEX ux_pengajuan_aktif ON pengajuan (nim, periode)
  WHERE status IN ('BARU', 'DISETUJUI');
