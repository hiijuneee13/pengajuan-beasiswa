const express = require('express');
const { pengajuanRoutes } = require('./pengajuanRoutes');

// Semua endpoint berada di bawah /api/v1/ (NFR-01).
function apiRoutes({ pengajuanController }) {
  const router = express.Router();
  router.get('/health', (_req, res) => res.json({ status: 'ok' }));
  router.use('/pengajuan', pengajuanRoutes(pengajuanController));
  return router;
}

module.exports = { apiRoutes };
