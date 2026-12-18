const test = require('node:test');
const assert = require('node:assert');
const N = require('../assets/nav-bar.js');

test('12 стилей, Классический первый', () => {
  assert.strictEqual(N.STYLES.length, 12);
  assert.strictEqual(N.STYLES[0].slug, 'ai');
  assert.strictEqual(N.STYLES.filter((s) => s.group === 'mood').length, 12);
});
test('currentStyle', () => {
  assert.strictEqual(N.currentStyle('/business/cases.html'), 'business');
  assert.strictEqual(N.currentStyle('/business/'), 'business');
  assert.strictEqual(N.currentStyle('/ai/keys'), 'ai');
  assert.strictEqual(N.currentStyle('/ai/'), 'ai');
  assert.strictEqual(N.currentStyle('/'), null);
  assert.strictEqual(N.currentStyle('/index.html'), null);
  assert.strictEqual(N.currentStyle('/img/x.webp'), null);
});
test('pageKey', () => {
  assert.strictEqual(N.pageKey('/bold/'), 'home');
  assert.strictEqual(N.pageKey('/bold/index.html'), 'home');
  assert.strictEqual(N.pageKey('/bold/case.html'), 'cases');
  assert.strictEqual(N.pageKey('/bold/services.html'), 'services');
  assert.strictEqual(N.pageKey('/bold/service.html'), 'services');
  assert.strictEqual(N.pageKey('/ai/keys'), 'cases');
  assert.strictEqual(N.pageKey('/ai/tilda'), 'cases');
  assert.strictEqual(N.pageKey('/ai/price'), 'services');
  assert.strictEqual(N.pageKey('/ai/otzivi'), 'reviews');
  assert.strictEqual(N.pageKey('/ai/blog/slug'), 'blog');
  assert.strictEqual(N.pageKey('/ai/rezume'), 'other');
  assert.strictEqual(N.pageKey('/bold/bonus.html'), 'other');
});
test('urlFor', () => {
  assert.strictEqual(N.urlFor('ai', 'cases'), '/ai/keys');
  assert.strictEqual(N.urlFor('ai', 'services'), '/#services');
  assert.strictEqual(N.urlFor('ai', 'home'), '/ai/');
  assert.strictEqual(N.urlFor('ai', 'other'), '/ai/');
  assert.strictEqual(N.urlFor('bold', 'reviews'), '/bold/reviews.html');
  assert.strictEqual(N.urlFor('bold', 'home'), '/bold/');
  assert.strictEqual(N.urlFor('bold', 'other'), '/bold/');
});

const fs = require('fs'), pth = require('path');
test('в шапках стилей нет пункта «Демо-бот»', () => {
  const dir = pth.join(__dirname, '..');
  const bad = fs.readdirSync(dir).filter((d) => fs.existsSync(pth.join(dir, d, 'index.html'))).filter((d) => {
    const html = fs.readFileSync(pth.join(dir, d, 'index.html'), 'utf8');
    const head = (html.match(/<header[\s\S]*?<\/header>/) || [''])[0];
    return /data-page="bot"/.test(head);
  });
  assert.deepStrictEqual(bad, []);
});
test('NAV движка: кейсы, услуги, отзывы, блог', () => {
  const src = fs.readFileSync(pth.join(__dirname, '../assets/engine.js'), 'utf8');
  const m = src.match(/const NAV = \[(.*?)\];/);
  assert.deepStrictEqual([...m[1].matchAll(/\['(\w+)'/g)].map((x) => x[1]), ['cases', 'services', 'reviews', 'blog']);
});
test('«Написать» ведёт на форму заявки сайта, а не на t.me', () => {
  assert.strictEqual(N.urlFor('ai', 'contact'), '/ai/form');
  assert.strictEqual(N.urlFor('business', 'contact'), '/business/contact.html');
  assert.strictEqual(N.urlFor('creative', 'contact'), '/creative/brief.html');
});
test('кнопки связи с t.me ведут на страницу связи, ссылки «Telegram» — в Telegram', () => {
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', 'Написать'), true);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', 'Обсудить проект'), true);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec?text=x', 'Хочу так же'), true);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', 'Написать в Telegram'), false);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', 'Telegram · @PavelTexSpec'), false);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', 'Телеграм'), false);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', '$ open telegram'), false);
  assert.strictEqual(N.toContact('https://t.me/PavelTexSpec', ''), false);
  assert.strictEqual(N.toContact('https://t.me/Bot_PortfolioRabot?start=quiz', 'Открыть бота'), false);
  assert.strictEqual(N.toContact('https://example.com/', 'Написать'), false);
});
