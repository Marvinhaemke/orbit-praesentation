import { test } from 'node:test';
import assert from 'node:assert/strict';
import live from '../api/live.js';

const url = 'http://localhost:4891/api/live';
const read = (suffix = '') => live.fetch(new Request(url + suffix)).then(res => res.json());
const change = (data, origin = 'http://localhost:4891') => live.fetch(new Request(url, {
  method: 'POST', headers: { origin, host: 'localhost:4891', 'content-type': 'application/json' },
  body: JSON.stringify(data)
}));
const initial = { action: 'start', slide: 8, views: [0, 0, 0, 0], zoom: false };

test('GET, Start, Beitritt, Bildwechsel und Ende', async () => {
  assert.equal((await read()).session, null);
  const a = await (await change(initial)).json();
  assert.ok(a.session);
  assert.deepEqual(await read(), a);
  assert.deepEqual(await (await change({ ...initial, slide: 4 })).json(), a);
  const waiting = read('?after=' + a.revision);
  const updated = await (await change({
    ...a, action: 'set', slide: 9, views: [2, 0, 0, 0], zoom: true
  })).json();
  assert.ok(updated.revision > a.revision);
  assert.equal(updated.slide, 9);
  assert.deepEqual(await waiting, updated);
  assert.equal((await change({ ...a, action: 'set', slide: 7 })).status, 409);
  assert.equal((await change({ ...updated, action: 'end', session: 'expired' })).status, 409);
  assert.deepEqual(await read(), updated);
  const last = await (await change({ ...updated, action: 'set', slide: 16, zoom: false })).json();
  assert.equal(last.slide, 16);
  assert.deepEqual(await read(), last);
  const ended = await (await change({ action: 'end', session: a.session })).json();
  assert.equal(ended.session, null);
  assert.ok(ended.revision > last.revision);
  assert.equal((await change({ ...updated, action: 'set' })).status, 409);
  assert.equal((await read()).session, null);
});

test('Nur gültige Folien und Bildansichten akzeptieren', async () => {
  for (const extra of [{ slide: 17 }, { slide: 0 }, { zoom: true }, { views: [0] },
    { views: [0, 0, 3, 0] }, { slide: '2' }, { action: 'delete' }]) {
    assert.equal((await change({ ...initial, ...extra })).status, 400);
  }
  assert.equal((await change(initial, 'https://other.example')).status, 403);
  assert.equal((await read()).session, null);
});
