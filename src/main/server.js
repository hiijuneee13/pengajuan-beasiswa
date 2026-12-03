const config = require('../../configs');
const { createApp } = require('./app');
const { createLogger } = require('./utils/logger');
const { createPengajuanRepository } = require('./repositories/repositoryFactory');
const { PengajuanService } = require('./services/pengajuanService');

const logger = createLogger({ level: config.logLevel });
const repository = createPengajuanRepository(config);
const pengajuanService = new PengajuanService(repository, {
  periodeAktif: config.periodeAktif,
  logger,
});
const app = createApp({ pengajuanService, logger });

const server = app.listen(config.port, () => {
  logger.info('server berjalan', { port: config.port, env: config.env, db: config.dbDriver });
});

function shutdown(signal) {
  logger.info('server dihentikan', { signal });
  server.close(() => {
    repository.close();
    process.exit(0);
  });
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
