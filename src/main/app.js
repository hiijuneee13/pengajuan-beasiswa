const express = require('express');
const { PengajuanController } = require('./controllers/pengajuanController');
const { apiRoutes } = require('./routes');
const { requestContext } = require('./middleware/requestContext');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// App dibuat lewat fungsi (bukan langsung listen) supaya test bisa memasang dependensi
// tiruan dan memanggil endpoint tanpa membuka port.
function createApp({ pengajuanService, logger }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestContext(logger));
  app.use(express.json({ limit: '10kb' })); // NFR-01: format JSON
  app.use('/api/v1', apiRoutes({ pengajuanController: new PengajuanController(pengajuanService) }));
  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}

module.exports = { createApp };
