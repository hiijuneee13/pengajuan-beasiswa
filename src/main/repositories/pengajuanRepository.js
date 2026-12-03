// "Antarmuka" repository. JavaScript tidak punya interface, jadi dibuat kelas dasar yang
// melempar error bila method belum diimplementasikan. Service hanya bergantung pada kontrak
// ini, sehingga SQLite dan InMemory bisa saling menggantikan (pola Repository).
class PengajuanRepository {
  /** Simpan pengajuan baru. Mengembalikan objek yang tersimpan. */
  // eslint-disable-next-line no-unused-vars
  save(_pengajuan) {
    throw new Error('PengajuanRepository.save() belum diimplementasikan');
  }

  /** Cari pengajuan berstatus BARU/DISETUJUI milik nim pada periode tertentu (atau null). */
  // eslint-disable-next-line no-unused-vars
  findAktifByNim(_nim, _periode) {
    throw new Error('PengajuanRepository.findAktifByNim() belum diimplementasikan');
  }

  close() {}
}

module.exports = { PengajuanRepository };
