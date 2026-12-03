const { inputValid, buildService, PERIODE } = require('./helpers');
const { ValidationError, BusinessRuleError, ConflictError } = require('../main/utils/errors');

describe('PengajuanService.create (FR-01)', () => {
  describe('data valid', () => {
    it('menyimpan pengajuan dengan id, status BARU, dan waktu dibuat', () => {
      // Arrange
      const { service, repository } = buildService();
      // Act
      const hasil = service.create(inputValid());
      // Assert
      expect(hasil).toMatchObject({
        id: '11111111-1111-4111-8111-111111111111',
        status: 'BARU',
        dibuatPada: '2026-12-01T03:00:00.000Z',
        periode: PERIODE,
      });
      expect(repository.findAktifByNim('254107060012', PERIODE)).not.toBeNull();
    });

    it('merapikan nama dan email (trim, huruf kecil)', () => {
      const { service } = buildService();
      const hasil = service.create(inputValid({ nama: '  Rizal  ', email: ' Rizal@Example.COM ' }));
      expect(hasil.nama).toBe('Rizal');
      expect(hasil.email).toBe('rizal@example.com');
    });
  });

  describe('input tidak valid (400)', () => {
    it('menolak semua field kosong dan melaporkan tiap field yang wajib', () => {
      const { service } = buildService();
      let error;
      try {
        service.create({});
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.details.map((d) => d.field)).toEqual(
        expect.arrayContaining([
          'nim',
          'nama',
          'email',
          'ipk',
          'semester',
          'jenisBeasiswa',
          'penghasilanOrtu',
        ])
      );
    });

    it.each([
      ['email tanpa @', { email: 'rizal.example.com' }, 'email'],
      ['ipk di atas 4.00', { ipk: 4.01 }, 'ipk'],
      ['ipk negatif', { ipk: -0.1 }, 'ipk'],
      ['semester 0', { semester: 0 }, 'semester'],
      ['semester 15', { semester: 15 }, 'semester'],
      ['jenis beasiswa tidak dikenal', { jenisBeasiswa: 'OLAHRAGA' }, 'jenisBeasiswa'],
      ['penghasilan negatif', { penghasilanOrtu: -1 }, 'penghasilanOrtu'],
      ['nim bukan angka', { nim: 'ABC123' }, 'nim'],
    ])('menolak %s', (_nama, override, field) => {
      const { service } = buildService();
      expect(() => service.create(inputValid(override))).toThrow(ValidationError);
      try {
        service.create(inputValid(override));
      } catch (e) {
        expect(e.details.map((d) => d.field)).toContain(field);
      }
    });

    it('tidak menyertakan nilai input di detail error (menjaga data sensitif)', () => {
      const { service } = buildService();
      try {
        service.create(inputValid({ email: 'salah-format', penghasilanOrtu: -5 }));
      } catch (e) {
        expect(JSON.stringify(e.details)).not.toContain('salah-format');
        expect(JSON.stringify(e.details)).not.toContain('-5');
      }
    });
  });

  describe('aturan bisnis dan kasus batas (422)', () => {
    it('menolak PRESTASI dengan ipk 2.99', () => {
      const { service } = buildService();
      expect(() => service.create(inputValid({ ipk: 2.99 }))).toThrow(BusinessRuleError);
    });

    it('menerima PRESTASI dengan ipk tepat 3.00 (batas bawah)', () => {
      const { service } = buildService();
      expect(service.create(inputValid({ ipk: 3.0 })).status).toBe('BARU');
    });

    it('menerima KURANG_MAMPU walaupun ipk di bawah 3.00', () => {
      const { service } = buildService();
      const hasil = service.create(inputValid({ jenisBeasiswa: 'KURANG_MAMPU', ipk: 2.0 }));
      expect(hasil.jenisBeasiswa).toBe('KURANG_MAMPU');
    });

    it('menerima nilai batas ipk 0.00 dan 4.00, semester 1 dan 14', () => {
      const { service } = buildService();
      expect(
        service.create(
          inputValid({ nim: '1001', jenisBeasiswa: 'KURANG_MAMPU', ipk: 0, semester: 1 })
        )
      ).toBeDefined();
      expect(service.create(inputValid({ nim: '1002', ipk: 4, semester: 14 }))).toBeDefined();
    });
  });

  describe('duplikat pengajuan (409)', () => {
    it('menolak NIM yang sudah punya pengajuan BARU pada periode yang sama', () => {
      const { service } = buildService();
      service.create(inputValid());
      expect(() => service.create(inputValid())).toThrow(ConflictError);
    });

    it('menolak NIM yang sudah punya pengajuan DISETUJUI', () => {
      const { service, repository } = buildService();
      service.create(inputValid());
      repository.items[0].status = 'DISETUJUI';
      expect(() => service.create(inputValid())).toThrow(ConflictError);
    });

    it('mengizinkan pengajuan baru bila pengajuan sebelumnya DITOLAK', () => {
      const { service, repository } = buildService();
      service.create(inputValid());
      repository.items[0].status = 'DITOLAK';
      expect(service.create(inputValid()).status).toBe('BARU');
    });

    it('mengizinkan NIM yang sama pada periode berbeda', () => {
      const { service, repository } = buildService();
      repository.items.push({
        ...inputValid(),
        id: 'lama',
        periode: '2025-GENAP',
        status: 'DISETUJUI',
      });
      expect(service.create(inputValid()).periode).toBe(PERIODE);
    });
  });

  describe('logging (NFR-02)', () => {
    it('tidak menulis email, penghasilan, nim, atau nama ke log', () => {
      const { service, logLines } = buildService();
      service.create(inputValid());
      const semua = logLines.join('\n');
      expect(semua).toContain('pengajuan dibuat');
      expect(semua).not.toContain('rizal@example.com');
      expect(semua).not.toContain('4000000');
      expect(semua).not.toContain('254107060012');
      expect(semua).not.toContain('Rizal Maulana');
    });
  });
});
