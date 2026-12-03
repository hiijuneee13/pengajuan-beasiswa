// Semua error yang "sengaja" dilempar aplikasi mewarisi AppError.
// Alasannya: error handler cukup membaca statusCode/code dari sini, jadi pemetaan
// exception -> kode HTTP ada di satu tempat dan konsisten.
class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'KESALAHAN_SERVER', details } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

class ValidationError extends AppError {
  constructor(details, message = 'Data yang dikirim tidak valid') {
    super(message, { statusCode: 400, code: 'VALIDASI_GAGAL', details });
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Sumber daya tidak ditemukan') {
    super(message, { statusCode: 404, code: 'TIDAK_DITEMUKAN' });
  }
}

class ConflictError extends AppError {
  constructor(message = 'Data sudah ada') {
    super(message, { statusCode: 409, code: 'DUPLIKAT' });
  }
}

class BusinessRuleError extends AppError {
  constructor(message, details) {
    super(message, { statusCode: 422, code: 'ATURAN_BISNIS_DILANGGAR', details });
  }
}

module.exports = { AppError, ValidationError, NotFoundError, ConflictError, BusinessRuleError };
