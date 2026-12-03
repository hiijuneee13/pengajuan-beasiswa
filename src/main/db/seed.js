// Data awal untuk development/demo. Hanya mengisi bila tabel masih kosong.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('../../../configs');
const { runMigrations } = require('./migrate');
const { SqlitePengajuanRepository } = require('../repositories/sqlitePengajuanRepository');

fs.mkdirSync(path.dirname(path.resolve(config.dbPath)), { recursive: true });
const db = new Database(config.dbPath);
runMigrations(db);

const count = db.prepare('SELECT COUNT(*) AS n FROM pengajuan').get().n;
if (count > 0) {
  process.stdout.write('Tabel sudah berisi data, seed dilewati\n');
} else {
  const repo = new SqlitePengajuanRepository(db);
  const base = {
    periode: config.periodeAktif,
    status: 'BARU',
    dibuatPada: new Date().toISOString(),
    diverifikasiPada: null,
    alasanPenolakan: null,
  };
  repo.save({
    ...base,
    id: '00000000-0000-4000-8000-000000000001',
    nim: '254107060001',
    nama: 'Contoh Mahasiswa Satu',
    email: 'contoh1@example.com',
    ipk: 3.8,
    semester: 3,
    jenisBeasiswa: 'PRESTASI',
    penghasilanOrtu: 5000000,
  });
  repo.save({
    ...base,
    id: '00000000-0000-4000-8000-000000000002',
    nim: '254107060002',
    nama: 'Contoh Mahasiswa Dua',
    email: 'contoh2@example.com',
    ipk: 2.9,
    semester: 4,
    jenisBeasiswa: 'KURANG_MAMPU',
    penghasilanOrtu: 1500000,
  });
  process.stdout.write('Seed selesai: 2 data contoh\n');
}
db.close();
