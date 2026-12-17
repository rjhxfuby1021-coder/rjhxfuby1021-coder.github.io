// Run after node build.js. Verify rendered pages and assets without calling third-party services.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const site = path.resolve(__dirname, '../site');
const read = file => fs.readFileSync(path.join(site, file), 'utf8');
const links = [...read('sitemap.xml').matchAll(/<loc>https:\/\/texspeckps\.ru(.*?)<\/loc>/g)]
  .map(match => match[1]).filter(url => !url.startsWith('/ai/'));
const catalog = read('portfolio/index.html');
const projects = [...catalog.matchAll(/class="work" href="([^"]+)"/g)].map(m=>m[1]);
assert.ok(projects.length > 0);
assert.deepEqual(new Set(links.filter(u=>u.startsWith('/portfolio/') && u!='/portfolio/')),new Set(projects));
for (const url of links) {
  const html = read(url+'index.html');
  assert.equal((html.match(/<h1>/g)||[]).length,1,url);
  assert.ok(html.includes('id="contact"'),url);
  assert.ok(html.includes('href="https://texspeckps.ru'+url+'"'),url);
  assert.doesNotMatch(html,/\[object Object\]|\bundefined\b/,url);
  for(const [,attr,raw] of html.matchAll(/\b(href|src)="(\/[^"]*|#[^"]*)"/g)){
    const [file,fragment]=raw.split('#');
    if(!file && fragment)assert.ok(html.includes('id="'+fragment+'"'),url+' '+raw);
    if(!file)continue;
    const dest=path.join(site,file.split('?')[0]);
    assert.ok(fs.existsSync(dest),url+' '+attr+' '+raw);
    if(fs.statSync(dest).isDirectory())assert.ok(fs.existsSync(path.join(dest,'index.html')),raw);
  }
}
assert.equal((read('index.html').match(/aria-pressed="false"/g)||[]).length,8);
console.log(links.length+' pages, '+projects.length+' projects verified');
