const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { runMigrations } = require('../db/migrate');
const { InMemoryPengajuanRepository } = require('./inMemoryPengajuanRepository');
const { SqlitePengajuanRepository } = require('./sqlitePengajuanRepository');

// Factory: satu-satunya tempat yang tahu implementasi mana yang dipakai.
// Memilih lewat konfigurasi (DB_DRIVER) membuat service dan controller tidak perlu diubah
// ketika sumber data diganti.
function createPengajuanRepository({ dbDriver, dbPath }) {
  if (dbDriver === 'memory') return new InMemoryPengajuanRepository();

  if (dbDriver === 'sqlite') {
    if (dbPath !== ':memory:')
      fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
    const db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    runMigrations(db);
    return new SqlitePengajuanRepository(db);
  }

  throw new Error(`DB_DRIVER tidak dikenal: ${dbDriver}`);
}

module.exports = { createPengajuanRepository };
