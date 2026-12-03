// "Build" untuk proyek JavaScript: menyalin file yang dibutuhkan runtime ke dist/,
// menulis BUILD_INFO.json (versi + commit), lalu smoke test memuat app dari dist/.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const pkg = require(path.join(root, 'package.json'));

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const dir of ['src/main', 'configs']) {
  fs.cpSync(path.join(root, dir), path.join(dist, dir), { recursive: true });
}
for (const file of ['package.json', 'package-lock.json', '.env.example']) {
  if (fs.existsSync(path.join(root, file)))
    fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

const info = {
  name: pkg.name,
  version: pkg.version,
  commit: process.env.GITHUB_SHA || 'lokal',
  builtAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(dist, 'BUILD_INFO.json'), JSON.stringify(info, null, 2) + '\n');

// Smoke test: pastikan hasil build bisa dimuat (menangkap file yang lupa tersalin).
// Memakai node_modules milik root karena dependensi tidak ikut disalin.
module.paths.unshift(path.join(root, 'node_modules'));
process.env.NODE_PATH = path.join(root, 'node_modules');
require('module').Module._initPaths();
require(path.join(dist, 'src/main/app.js'));

process.stdout.write(`Build selesai: ${pkg.name}@${pkg.version} -> dist/\n`);
