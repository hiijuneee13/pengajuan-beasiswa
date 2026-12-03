const express = require('express');

function pengajuanRoutes(controller) {
  const router = express.Router();
  router.post('/', controller.create); // FR-01
  // FR-02: router.get('/', controller.list); router.get('/:id', controller.detail);
  // FR-03: router.patch('/:id/verifikasi', controller.verifikasi);
  return router;
}

module.exports = { pengajuanRoutes };
