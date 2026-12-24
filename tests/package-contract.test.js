import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('HACS metadata, package and built card agree', async () => {
  const [pkg, hacs, bundle] = await Promise.all([
    readFile(new URL('package.json', root), 'utf8').then(JSON.parse),
    readFile(new URL('hacs.json', root), 'utf8').then(JSON.parse),
    readFile(new URL('uninus-greenhouse-shade-card.js', root), 'utf8'),
  ]);
  assert.equal(pkg.main, 'uninus-greenhouse-shade-card.js');
  assert.equal(hacs.filename, pkg.main);
  assert.match(bundle, /uninus-greenhouse-shade-card/);
  assert.match(bundle, /uninus-greenhouse-causal-card/); // legacy alias tag ships in the same bundle
  assert.match(bundle.split('\n')[0], new RegExp(`v${pkg.version.replaceAll('.', '\\.')}`));
});

test('README documents HACS Dashboard install, draggable thresholds and config', async () => {
  const readme = await readFile(new URL('README.md', root), 'utf8');
  assert.match(readme, /HACS/);
  assert.match(readme, /Dashboard/);
  assert.match(readme, /拖曳|drag/i);
  assert.match(readme, /input_number/);
  assert.match(readme, /switch/);
  assert.match(readme, /device_type/);
  assert.match(readme, /custom:uninus-greenhouse-shade-card/);
});

test('card picker metadata links to the standalone card repository', async () => {
  const source = await readFile(new URL('src/index.js', root), 'utf8');
  assert.match(source, /documentationURL:'https:\/\/github\.com\/ivanlee1007\/uninus-greenhouse-shade-card'/);
});