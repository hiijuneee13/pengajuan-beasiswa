const Database = require('better-sqlite3');
const { runMigrations } = require('../main/db/migrate');
const { SqlitePengajuanRepository } = require('../main/repositories/sqlitePengajuanRepository');
const { InMemoryPengajuanRepository } = require('../main/repositories/inMemoryPengajuanRepository');
const { createPengajuanRepository } = require('../main/repositories/repositoryFactory');
const { ConflictError } = require('../main/utils/errors');
const { inputValid, PERIODE } = require('./helpers');

const record = (override = {}) => ({
  id: 'id-1',
  ...inputValid(),
  periode: PERIODE,
  status: 'BARU',
  dibuatPada: '2026-12-01T03:00:00.000Z',
  diverifikasiPada: null,
  alasanPenolakan: null,
  ...override,
});

// Kontrak yang sama dijalankan ke kedua implementasi agar perilakunya terbukti setara.
describe.each([
  [
    'SQLite (in-memory db)',
    () => {
      const db = new Database(':memory:');
      runMigrations(db);
      return new SqlitePengajuanRepository(db);
    },
  ],
  ['InMemory', () => new InMemoryPengajuanRepository()],
])('kontrak PengajuanRepository: %s', (_nama, buat) => {
  it('menyimpan dan menemukan pengajuan aktif berdasarkan nim + periode', () => {
    const repo = buat();
    repo.save(record());
    expect(repo.findAktifByNim('254107060012', PERIODE)).toMatchObject({
      id: 'id-1',
      status: 'BARU',
    });
    expect(repo.findAktifByNim('254107060012', '2020-GENAP')).toBeNull();
  });

  it('menolak dua pengajuan aktif untuk nim dan periode yang sama', () => {
    const repo = buat();
    repo.save(record());
    expect(() => repo.save(record({ id: 'id-2' }))).toThrow(ConflictError);
  });

  it('tidak menganggap pengajuan DITOLAK sebagai aktif', () => {
    const repo = buat();
    repo.save(record({ status: 'DITOLAK' }));
    expect(repo.findAktifByNim('254107060012', PERIODE)).toBeNull();
    expect(() => repo.save(record({ id: 'id-2' }))).not.toThrow();
  });
});

describe('repositoryFactory & migrasi', () => {
  it('memilih implementasi sesuai DB_DRIVER', () => {
    expect(createPengajuanRepository({ dbDriver: 'memory' })).toBeInstanceOf(
      InMemoryPengajuanRepository
    );
    const sqlite = createPengajuanRepository({ dbDriver: 'sqlite', dbPath: ':memory:' });
    expect(sqlite).toBeInstanceOf(SqlitePengajuanRepository);
    sqlite.close();
    expect(() => createPengajuanRepository({ dbDriver: 'mongo' })).toThrow(
      'DB_DRIVER tidak dikenal'
    );
  });

  it('menjalankan migrasi sekali saja walau dipanggil berulang', () => {
    const db = new Database(':memory:');
    expect(runMigrations(db)).toEqual(['001_create_pengajuan.sql']);
    expect(runMigrations(db)).toEqual([]);
  });
});
