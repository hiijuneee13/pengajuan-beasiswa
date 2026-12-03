const JENIS_BEASISWA = Object.freeze({ PRESTASI: 'PRESTASI', KURANG_MAMPU: 'KURANG_MAMPU' });
const IPK_MIN_PRESTASI = 3.0;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_PATTERN = /^\d{4,20}$/;

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

// Mengembalikan daftar kesalahan per field. Nilai yang salah sengaja TIDAK ikut dikembalikan
// supaya data sensitif (email, penghasilan) tidak bocor lewat pesan error maupun log (NFR-02).
function validatePengajuan(input) {
  const errors = [];
  const add = (field, message) => errors.push({ field, message });

  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return [{ field: 'body', message: 'Body harus berupa objek JSON' }];
  }

  const required = ['nim', 'nama', 'email', 'ipk', 'semester', 'jenisBeasiswa', 'penghasilanOrtu'];
  for (const field of required) {
    if (isBlank(input[field])) add(field, 'wajib diisi');
  }
  const missing = new Set(errors.map((e) => e.field));

  if (!missing.has('nim') && !(typeof input.nim === 'string' && NIM_PATTERN.test(input.nim))) {
    add('nim', 'harus berupa string angka 4-20 digit');
  }
  if (!missing.has('nama') && typeof input.nama !== 'string') {
    add('nama', 'harus berupa teks');
  }
  if (
    !missing.has('email') &&
    !(typeof input.email === 'string' && EMAIL_PATTERN.test(input.email.trim()))
  ) {
    add('email', 'format email tidak valid');
  }
  if (!missing.has('ipk')) {
    if (typeof input.ipk !== 'number' || !Number.isFinite(input.ipk)) {
      add('ipk', 'harus berupa angka');
    } else if (input.ipk < 0 || input.ipk > 4) {
      add('ipk', 'harus di antara 0.00 dan 4.00');
    }
  }
  if (!missing.has('semester')) {
    if (!Number.isInteger(input.semester)) {
      add('semester', 'harus berupa bilangan bulat');
    } else if (input.semester < 1 || input.semester > 14) {
      add('semester', 'harus di antara 1 dan 14');
    }
  }
  if (
    !missing.has('jenisBeasiswa') &&
    !Object.values(JENIS_BEASISWA).includes(input.jenisBeasiswa)
  ) {
    add('jenisBeasiswa', 'harus PRESTASI atau KURANG_MAMPU');
  }
  if (!missing.has('penghasilanOrtu')) {
    if (!Number.isInteger(input.penghasilanOrtu) || input.penghasilanOrtu < 0) {
      add('penghasilanOrtu', 'harus berupa bilangan bulat 0 atau lebih (rupiah per bulan)');
    }
  }
  return errors;
}

module.exports = { validatePengajuan, JENIS_BEASISWA, IPK_MIN_PRESTASI };
