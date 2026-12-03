// Logger JSON terstruktur. Field sensitif disaring di sini (bukan di pemanggil) karena
// aturan NFR-02 harus berlaku di mana pun log ditulis, termasuk oleh kode yang lupa menyaring.
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };
const SENSITIVE_KEYS = new Set([
  'email',
  'penghasilanortu',
  'nim',
  'nama',
  'ipk',
  'password',
  'token',
  'authorization',
]);

function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        SENSITIVE_KEYS.has(k.toLowerCase()) ? '[DISAMARKAN]' : redact(v),
      ])
    );
  }
  return value;
}

function createLogger({
  level = 'info',
  write = (line) => process.stdout.write(line + '\n'),
} = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;
  const log = (lvl, msg, fields = {}) => {
    if (LEVELS[lvl] < threshold) return;
    write(JSON.stringify({ time: new Date().toISOString(), level: lvl, msg, ...redact(fields) }));
  };
  return {
    debug: (msg, fields) => log('debug', msg, fields),
    info: (msg, fields) => log('info', msg, fields),
    warn: (msg, fields) => log('warn', msg, fields),
    error: (msg, fields) => log('error', msg, fields),
  };
}

module.exports = { createLogger, redact };
