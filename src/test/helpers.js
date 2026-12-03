const { InMemoryPengajuanRepository } = require('../main/repositories/inMemoryPengajuanRepository');
const { PengajuanService } = require('../main/services/pengajuanService');
const { createLogger } = require('../main/utils/logger');

const PERIODE = '2026-GANJIL';

// Input FR-01 yang valid; test mengubah satu field saja agar sebab kegagalan jelas.
const inputValid = (override = {}) => ({
  nim: '254107060012',
  nama: 'Rizal Maulana',
  email: 'rizal@example.com',
  ipk: 3.5,
  semester: 3,
  jenisBeasiswa: 'PRESTASI',
  penghasilanOrtu: 4000000,
  ...override,
});

// Logger yang menampung semua baris log agar bisa diperiksa isinya.
function createCapturingLogger() {
  const lines = [];
  return { logger: createLogger({ level: 'debug', write: (l) => lines.push(l) }), lines };
}

function buildService(overrides = {}) {
  const repository = overrides.repository || new InMemoryPengajuanRepository();
  const { logger, lines } = createCapturingLogger();
  const service = new PengajuanService(repository, {
    periodeAktif: PERIODE,
    logger,
    now: () => new Date('2026-12-01T03:00:00.000Z'),
    generateId: () => '11111111-1111-4111-8111-111111111111',
    ...overrides.options,
  });
  return { service, repository, logLines: lines };
}

module.exports = { PERIODE, inputValid, buildService, createCapturingLogger };
