import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createPetServer } from '../server.js';

test('the local host serves the pane, bundled SDK, scripts and cat sprites', async (t) => {
  const server = createPetServer();
  t.after(() => server.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${origin}/?preview`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<title>Tableau Pets<\/title>/);

  for (const [path, type] of [
    ['/app.css', 'text/css'],
    ['/app.js', 'text/javascript'],
    ['/core/pet.js', 'text/javascript'],
    ['/pets/index.js', 'text/javascript'],
    ['/pets/cat/definition.js', 'text/javascript'],
    ['/title-bar.js', 'text/javascript'],
    ['/vendor/tableau.extensions.1.18.1.min.js', 'text/javascript'],
    ['/pets/cat/frames.png', 'image/png'],
    ['/pets/black-cat/definition.js', 'text/javascript'],
    ['/pets/black-cat/frames.png', 'image/png'],
  ]) {
    const asset = await fetch(origin + path, { method: 'HEAD' });
    assert.equal(asset.status, 200, path);
    assert.ok(asset.headers.get('content-type').startsWith(type), path);
    assert.ok(Number(asset.headers.get('content-length')) > 0, path);
  }

  assert.equal((await fetch(`${origin}/package.json`)).status, 404);
  assert.equal((await fetch(`${origin}/pets/missing/frames.png`)).status, 404);
  assert.equal((await fetch(`${origin}/pets/cat/private.json`)).status, 404);
  assert.equal((await fetch(`${origin}/`, { method: 'POST' })).status, 405);
});
