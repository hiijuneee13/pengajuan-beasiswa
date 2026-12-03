// Urutan prioritas konfigurasi: variabel lingkungan (.env) > file profil per lingkungan > default.
// Alasannya: secret dan nilai khusus mesin tidak boleh ada di kode, tapi default yang aman
// tetap dibutuhkan supaya aplikasi bisa jalan di mesin baru tanpa setup panjang.
require('dotenv').config();

const env = process.env.NODE_ENV || 'development';

function loadProfile(name) {
  try {
    return require(`./${name}`);
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') return {}; // mis. NODE_ENV=test tidak punya profil
    throw err;
  }
}

const profile = loadProfile(env);
const pick = (envName, key, fallback) => process.env[envName] ?? profile[key] ?? fallback;

module.exports = {
  env,
  port: Number(pick('PORT', 'port', 3000)),
  dbDriver: pick('DB_DRIVER', 'dbDriver', 'sqlite'),
  dbPath: pick('DB_PATH', 'dbPath', './data/pengajuan.db'),
  logLevel: pick('LOG_LEVEL', 'logLevel', 'info'),
  periodeAktif: pick('PERIODE_AKTIF', 'periodeAktif', '2026-GANJIL'),
};
