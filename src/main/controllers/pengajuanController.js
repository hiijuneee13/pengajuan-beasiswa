// Controller hanya menerjemahkan HTTP <-> service: ambil body, panggil service,
// tentukan kode status. Tidak ada aturan bisnis di sini.
class PengajuanController {
  constructor(pengajuanService) {
    this.pengajuanService = pengajuanService;
    this.create = this.create.bind(this);
  }

  create(req, res, next) {
    try {
      const pengajuan = this.pengajuanService.create(req.body);
      res.status(201).json({ data: pengajuan });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = { PengajuanController };
