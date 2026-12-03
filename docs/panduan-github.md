# Panduan GitHub (satu kali jalan)

Akun: `hiijuneee13` · Repo: `pengajuan-beasiswa`. Skrip tidak meminta atau menyimpan token; kamu login sendiri saat Git meminta.

**Prasyarat:** Git terpasang dan identitas sudah diatur (`git config --global user.name "..."`, `git config --global user.email "..."`). Di Windows, jalankan perintah di **Git Bash**.

1. **Buat repo kosong di GitHub.**
   Buka <https://github.com/new>, isi *Repository name* `pengajuan-beasiswa`, pilih Public atau Private, dan **jangan** centang *Add a README*, *.gitignore*, maupun *license* (repo harus benar-benar kosong, kalau tidak push pertama akan ditolak). Klik *Create repository*.

2. **Ekstrak zip** `pengajuan-beasiswa.zip`, lalu masuk ke foldernya:
   ```bash
   cd pengajuan-beasiswa
   ```

3. **Jalankan skrip workflow.**
   ```bash
   bash scripts/git-workflow.sh
   ```
   Skrip akan: `git init` → commit awal di `main` → buat `develop` → pasang remote → push `main` dan `develop` → buat `feature/pengajuan-beasiswa` → 6 commit bermakna → push branch fitur → membuat PR ke `develop` (bila `gh` terpasang dan sudah login).
   Saat push pertama, jendela login GitHub akan muncul; masuk dengan akunmu.
   Ingin latihan dulu tanpa menyentuh GitHub? Jalankan `DRY_RUN=1 bash scripts/git-workflow.sh` di salinan folder (hapus folder `.git` setelahnya).

4. **Buka Pull Request** (jika langkah 3 tidak membuatnya otomatis).
   Buka <https://github.com/hiijuneee13/pengajuan-beasiswa/pulls> → *New pull request* → base `develop`, compare `feature/pengajuan-beasiswa` → judul `feat: pengajuan beasiswa FR-01 (#FR-01)` → tempel isi `docs/PULL_REQUEST_TEMPLATE.md` ke deskripsi → *Create pull request*.

5. **Pastikan CI hijau.**
   Buka tab **Actions**. Workflow *CI* harus menampilkan tiga job berurutan: *Lint*, *Unit Test*, *Build & Package* (semua centang hijau). Di halaman run, bagian *Artifacts* berisi `laporan-uji` dan `pengajuan-beasiswa-build`. Status yang sama muncul di bagian bawah halaman PR.

6. **Setelah PR di-review:** klik *Merge pull request* ke `develop`. Untuk rilis, buat PR `develop` → `main`, lalu beri tag, misalnya:
   ```bash
   git checkout main && git pull
   git tag -a v1.0.0 -m "Rilis 1.0.0: FR-01 pengajuan beasiswa"
   git push origin v1.0.0
   ```

## Jika ada masalah

| Gejala | Penyebab / solusi |
|---|---|
| `Folder ini sudah berisi repositori Git` | Folder sudah pernah di-`git init`. Hapus folder `.git` atau ekstrak ulang zip. |
| Push ditolak (`fetch first` / `non-fast-forward`) | Repo di GitHub tidak kosong. Buat repo baru tanpa README. |
| CI gagal di `npm ci` | Pastikan `package-lock.json` ikut ter-commit (sudah ada di commit awal). |
| `gh: command not found` | Tidak masalah; buat PR lewat web (langkah 4). |
