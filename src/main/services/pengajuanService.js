const { randomUUID } = require('crypto');
const { validatePengajuan, JENIS_BEASISWA, IPK_MIN_PRESTASI } = require('../utils/validators');
const { ValidationError, BusinessRuleError, ConflictError } = require('../utils/errors');

// Service berisi aturan bisnis FR-01. Ia tidak tahu soal HTTP (itu urusan controller)
// maupun SQL (itu urusan repository), sehingga bisa diuji hanya dengan InMemoryRepo.
class PengajuanService {
  constructor(
    repository,
    { periodeAktif, logger, now = () => new Date(), generateId = randomUUID }
  ) {
    this.repository = repository;
    this.periodeAktif = periodeAktif;
    this.logger = logger;
    this.now = now;
    this.generateId = generateId;
  }

  create(input) {
    // 1) Validasi bentuk data -> 400
    const errors = validatePengajuan(input);
    if (errors.length > 0) throw new ValidationError(errors);

    const data = {
      nim: input.nim,
      nama: input.nama.trim(),
      email: input.email.trim().toLowerCase(),
      ipk: input.ipk,
      semester: input.semester,
      jenisBeasiswa: input.jenisBeasiswa,
      penghasilanOrtu: input.penghasilanOrtu,
    };

    // 2) Aturan bisnis -> 422. Dipisah dari validasi karena datanya sah secara format,
    //    hanya saja tidak memenuhi syarat beasiswa.
    if (data.jenisBeasiswa === JENIS_BEASISWA.PRESTASI && data.ipk < IPK_MIN_PRESTASI) {
      throw new BusinessRuleError('IPK minimal 3.00 untuk beasiswa PRESTASI', [
        { field: 'ipk', message: `minimal ${IPK_MIN_PRESTASI.toFixed(2)} untuk jenis PRESTASI` },
      ]);
    }

    // 3) Satu NIM satu pengajuan aktif per periode -> 409
    if (this.repository.findAktifByNim(data.nim, this.periodeAktif)) {
      throw new ConflictError('NIM sudah memiliki pengajuan BARU atau DISETUJUI pada periode ini');
    }

    const pengajuan = this.repository.save({
      id: this.generateId(),
      ...data,
      periode: this.periodeAktif,
      status: 'BARU',
      dibuatPada: this.now().toISOString(),
      diverifikasiPada: null,
      alasanPenolakan: null,
    });

    // Log hanya berisi id dan atribut non-sensitif (NFR-02).
    this.logger.info('pengajuan dibuat', {
      pengajuanId: pengajuan.id,
      jenisBeasiswa: pengajuan.jenisBeasiswa,
      status: pengajuan.status,
    });
    return pengajuan;
  }
}

module.exports = { PengajuanService };
