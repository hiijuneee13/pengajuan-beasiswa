#!/usr/bin/env bash
# Menyiapkan repositori Git dengan alur GitFlow sederhana (main, develop, feature/*).
# Jalankan SEKALI dari folder proyek setelah membuat repo KOSONG di GitHub:
#   bash scripts/git-workflow.sh
# Mode latihan tanpa push ke GitHub:  DRY_RUN=1 bash scripts/git-workflow.sh
# Skrip ini tidak meminta atau menyimpan token. Saat push, login GitHub memakai
# akunmu sendiri (browser / Git Credential Manager / gh auth login).
set -euo pipefail

REMOTE_URL="https://github.com/hiijuneee13/pengajuan-beasiswa.git"
FEATURE_BRANCH="feature/pengajuan-beasiswa"

cd "$(dirname "$0")/.."

if [ -d .git ]; then
  echo "Folder ini sudah berisi repositori Git. Skrip dihentikan agar riwayat tidak dobel." >&2
  exit 1
fi
if ! git config user.name >/dev/null || ! git config user.email >/dev/null; then
  echo "Atur identitas Git dulu:" >&2
  echo '  git config --global user.name  "Nama Kamu"' >&2
  echo '  git config --global user.email "email@kamu.com"' >&2
  exit 1
fi

# Perintah yang menyentuh GitHub dibungkus supaya bisa dilewati saat DRY_RUN.
remote() {
  if [ -n "${DRY_RUN:-}" ]; then echo "[dry-run] $*"; else "$@"; fi
}

echo "== 1. Inisialisasi repo dan commit awal di main =="
git init -b main
git add package.json package-lock.json .gitignore .eslintrc .prettierrc jest.config.js \
  .env.example README.md configs scripts
git commit -m "chore: inisialisasi proyek, konfigurasi, dan skrip build (#SETUP)"

echo "== 2. Buat branch develop dari main =="
git branch develop

echo "== 3. Hubungkan ke GitHub dan push main + develop =="
git remote add origin "$REMOTE_URL"
remote git push -u origin main develop

echo "== 4. Buat branch fitur dari develop =="
git checkout -b "$FEATURE_BRANCH" develop

echo "== 5. Commit bermakna (FR-01) =="
git add src/main/utils/errors.js src/main/utils/validators.js
git commit -m "feat: tambah validasi input dan kelas error pengajuan (#FR-01)"

git add src/main/utils/logger.js src/main/middleware
git commit -m "feat: tambah error handler terpusat dan log JSON tanpa data sensitif (#NFR-02)"

git add src/main/repositories src/main/db
git commit -m "feat: tambah repository pengajuan (SQLite, InMemory, Factory) dan migrasi (#FR-01)"

git add src/main/services src/main/controllers src/main/routes src/main/app.js src/main/server.js
git commit -m "feat: tambah service, controller, dan endpoint POST /api/v1/pengajuan (#FR-01)"

git add src/test
git commit -m "test: tambah unit test FR-01, repository, API, dan logger (#NFR-03)"

git add .github docs
git commit -m "ci: tambah pipeline CI dan dokumentasi API, traceability, serta panduan (#FR-01)"

# Pengaman: bila ada file lain yang belum ter-commit, masukkan juga.
if [ -n "$(git status --porcelain)" ]; then
  git add -A
  git commit -m "chore: tambah file pendukung (#SETUP)"
fi

echo "== 6. Push branch fitur =="
remote git push -u origin "$FEATURE_BRANCH"

echo "== 7. Buat Pull Request ke develop =="
if [ -z "${DRY_RUN:-}" ] && command -v gh >/dev/null 2>&1; then
  gh pr create --base develop --head "$FEATURE_BRANCH" \
    --title "feat: pengajuan beasiswa FR-01 (#FR-01)" \
    --body-file docs/PULL_REQUEST_TEMPLATE.md \
    || echo "gh gagal (belum login?). Buat PR lewat web: https://github.com/hiijuneee13/pengajuan-beasiswa/pulls"
else
  echo "Buat PR lewat web: https://github.com/hiijuneee13/pengajuan-beasiswa/pulls"
  echo "(base: develop, compare: $FEATURE_BRANCH, isi deskripsi dari docs/PULL_REQUEST_TEMPLATE.md)"
fi

echo
git log --oneline --decorate -n 8
