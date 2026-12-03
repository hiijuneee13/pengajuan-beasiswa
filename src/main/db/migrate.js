const fs = require('fs');
const path = require('path');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

// Menjalankan file .sql berurutan (nama file = urutan) dan mencatat yang sudah dijalankan,
// sehingga aman dipanggil berulang setiap aplikasi start.
function runMigrations(db, dir = MIGRATIONS_DIR) {
  db.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)'
  );
  const applied = new Set(
    db
      .prepare('SELECT name FROM schema_migrations')
      .all()
      .map((r) => r.name)
  );
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const executed = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString()
      );
    })();
    executed.push(file);
  }
  return executed;
}

module.exports = { runMigrations };

if (require.main === module) {
  const fsx = require('fs');
  const Database = require('better-sqlite3');
  const config = require('../../../configs');
  fsx.mkdirSync(path.dirname(path.resolve(config.dbPath)), { recursive: true });
  const db = new Database(config.dbPath);
  const executed = runMigrations(db);
  db.close();
  process.stdout.write(
    executed.length ? `Migrasi dijalankan: ${executed.join(', ')}\n` : 'Tidak ada migrasi baru\n'
  );
}
