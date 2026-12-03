const { PengajuanRepository } = require('./pengajuanRepository');
const { ConflictError } = require('../utils/errors');

const STATUS_AKTIF = ['BARU', 'DISETUJUI'];

// Dipakai untuk unit test: cepat, tanpa file database, dan tiap test mulai dari kondisi kosong.
class InMemoryPengajuanRepository extends PengajuanRepository {
  constructor() {
    super();
    this.items = [];
  }

  save(pengajuan) {
    // Meniru unique index di SQLite supaya perilaku kedua implementasi sama.
    if (
      STATUS_AKTIF.includes(pengajuan.status) &&
      this.findAktifByNim(pengajuan.nim, pengajuan.periode)
    ) {
      throw new ConflictError('NIM sudah memiliki pengajuan aktif pada periode ini');
    }
    this.items.push({ ...pengajuan });
    return { ...pengajuan };
  }

  findAktifByNim(nim, periode) {
    const found = this.items.find(
      (p) => p.nim === nim && p.periode === periode && STATUS_AKTIF.includes(p.status)
    );
    return found ? { ...found } : null;
  }
}

module.exports = { InMemoryPengajuanRepository };
