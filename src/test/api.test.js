const request = require('supertest');
const { createApp } = require('../main/app');
const { InMemoryPengajuanRepository } = require('../main/repositories/inMemoryPengajuanRepository');
const { PengajuanService } = require('../main/services/pengajuanService');
const { inputValid, createCapturingLogger, PERIODE } = require('./helpers');

function buildApp() {
  const { logger, lines } = createCapturingLogger();
  const service = new PengajuanService(new InMemoryPengajuanRepository(), {
    periodeAktif: PERIODE,
    logger,
  });
  return { app: createApp({ pengajuanService: service, logger }), lines };
}

describe('POST /api/v1/pengajuan', () => {
  it('201: membuat pengajuan dan mengembalikan data berstatus BARU', async () => {
    const { app } = buildApp();
    const res = await request(app).post('/api/v1/pengajuan').send(inputValid());
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ status: 'BARU', nim: '254107060012' });
    expect(res.body.data.id).toEqual(expect.any(String));
    expect(res.headers['x-trace-id']).toBeDefined();
  });

  it('400: input tidak valid, dengan daftar field yang salah', async () => {
    const { app } = buildApp();
    const res = await request(app)
      .post('/api/v1/pengajuan')
      .send(inputValid({ email: 'salah' }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDASI_GAGAL');
    expect(res.body.error.details[0].field).toBe('email');
  });

  it('400: body bukan JSON yang valid', async () => {
    const { app } = buildApp();
    const res = await request(app)
      .post('/api/v1/pengajuan')
      .set('Content-Type', 'application/json')
      .send('{rusak');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('JSON_TIDAK_VALID');
  });

  it('422: PRESTASI dengan ipk di bawah 3.00', async () => {
    const { app } = buildApp();
    const res = await request(app)
      .post('/api/v1/pengajuan')
      .send(inputValid({ ipk: 2.5 }));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('ATURAN_BISNIS_DILANGGAR');
  });

  it('409: pengajuan kedua dari NIM yang sama', async () => {
    const { app } = buildApp();
    await request(app).post('/api/v1/pengajuan').send(inputValid());
    const res = await request(app).post('/api/v1/pengajuan').send(inputValid());
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLIKAT');
  });

  it('log request mencatat path lengkap tanpa query string', async () => {
    const { app, lines } = buildApp();
    await request(app).post('/api/v1/pengajuan?x=1').send(inputValid());
    const log = lines.map((l) => JSON.parse(l)).find((l) => l.msg === 'request selesai');
    expect(log).toMatchObject({ method: 'POST', path: '/api/v1/pengajuan', status: 201 });
  });

  it('404: endpoint yang tidak ada', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/api/v1/tidak-ada');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TIDAK_DITEMUKAN');
  });

  it('log request tidak memuat email maupun penghasilan (NFR-02)', async () => {
    const { app, lines } = buildApp();
    await request(app).post('/api/v1/pengajuan?email=rahasia@example.com').send(inputValid());
    await request(app)
      .post('/api/v1/pengajuan')
      .send(inputValid({ email: 'bukan-email' }));
    const semua = lines.join('\n');
    expect(semua.length).toBeGreaterThan(0);
    expect(semua).not.toContain('rizal@example.com');
    expect(semua).not.toContain('rahasia@example.com');
    expect(semua).not.toContain('bukan-email');
    expect(semua).not.toContain('4000000');
  });
});
