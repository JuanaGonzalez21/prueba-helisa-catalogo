import { origenCors } from './cors.js';

describe('origenCors', () => {
  it('usa WEB_ORIGIN cuando está definido', () => {
    expect(origenCors('http://localhost:5181')).toBe('http://localhost:5181');
  });

  describe('sin WEB_ORIGIN acepta cualquier puerto de localhost', () => {
    const origen = origenCors(undefined) as RegExp;

    it.each([
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5181',
    ])('acepta %s', (url) => {
      expect(origen.test(url)).toBe(true);
    });

    it.each([
      'http://evil.com',
      'http://localhost.evil.com:5173',
      'https://localhost:5173',
      'http://localhost:5173.evil.com',
    ])('rechaza %s', (url) => {
      expect(origen.test(url)).toBe(false);
    });
  });
});
