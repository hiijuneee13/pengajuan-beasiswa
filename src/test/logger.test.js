const { createLogger, redact } = require('../main/utils/logger');

describe('logger', () => {
  it('menulis satu baris JSON dengan level dan pesan', () => {
    const lines = [];
    createLogger({ level: 'info', write: (l) => lines.push(l) }).info('halo', { a: 1 });
    expect(JSON.parse(lines[0])).toMatchObject({ level: 'info', msg: 'halo', a: 1 });
  });

  it('mengabaikan level di bawah ambang', () => {
    const lines = [];
    const log = createLogger({ level: 'warn', write: (l) => lines.push(l) });
    log.info('tidak tampil');
    log.error('tampil');
    expect(lines).toHaveLength(1);
  });

  it('menyamarkan field sensitif, termasuk yang bersarang', () => {
    const hasil = redact({ email: 'a@b.c', dalam: { penghasilanOrtu: 1, aman: 'ok' } });
    expect(hasil).toEqual({
      email: '[DISAMARKAN]',
      dalam: { penghasilanOrtu: '[DISAMARKAN]', aman: 'ok' },
    });
  });
});
