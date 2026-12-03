const { PengajuanRepository } = require('./pengajuanRepository');
const { ConflictError } = require('../utils/errors');

// Kolom database memakai snake_case, objek aplikasi memakai camelCase.
// Pemetaan dilakukan di sini saja supaya lapisan lain tidak tahu bentuk tabel.
function toRow(p) {
  return {
    id: p.id,
    nim: p.nim,
    nama: p.nama,
    email: p.email,
    ipk: p.ipk,
    semester: p.semester,
    jenis_beasiswa: p.jenisBeasiswa,
    penghasilan_ortu: p.penghasilanOrtu,
    periode: p.periode,
    status: p.status,
    dibuat_pada: p.dibuatPada,
    diverifikasi_pada: p.diverifikasiPada ?? null,
    alasan_penolakan: p.alasanPenolakan ?? null,
  };
}

function fromRow(r) {
  return {
    id: r.id,
    nim: r.nim,
    nama: r.nama,
    email: r.email,
    ipk: r.ipk,
    semester: r.semester,
    jenisBeasiswa: r.jenis_beasiswa,
    penghasilanOrtu: r.penghasilan_ortu,
    periode: r.periode,
    status: r.status,
    dibuatPada: r.dibuat_pada,
    diverifikasiPada: r.diverifikasi_pada,
    alasanPenolakan: r.alasan_penolakan,
  };
}

class SqlitePengajuanRepository extends PengajuanRepository {
  constructor(db) {
    super();
    this.db = db;
    // Prepared statement: aman dari SQL injection dan lebih cepat dipakai berulang.
    this.insertStmt = db.prepare(`
      INSERT INTO pengajuan (id, nim, nama, email, ipk, semester, jenis_beasiswa, penghasilan_ortu,
                             periode, status, dibuat_pada, diverifikasi_pada, alasan_penolakan)
      VALUES (@id, @nim, @nama, @email, @ipk, @semester, @jenis_beasiswa, @penghasilan_ortu,
              @periode, @status, @dibuat_pada, @diverifikasi_pada, @alasan_penolakan)
    `);
    this.findAktifStmt = db.prepare(
      `SELECT * FROM pengajuan WHERE nim = ? AND periode = ? AND status IN ('BARU','DISETUJUI')`
    );
  }

  save(pengajuan) {
    try {
      this.insertStmt.run(toRow(pengajuan));
    } catch (err) {
      // Pengaman terakhir bila dua request dengan NIM sama masuk bersamaan dan lolos
      // pemeriksaan di service: unique index di database tetap menolak yang kedua.
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new ConflictError('NIM sudah memiliki pengajuan aktif pada periode ini');
      }
      throw err;
    }
    return { ...pengajuan };
  }

  findAktifByNim(nim, periode) {
    const row = this.findAktifStmt.get(nim, periode);
    return row ? fromRow(row) : null;
  }

  close() {
    this.db.close();
  }
}

module.exports = { SqlitePengajuanRepository };
