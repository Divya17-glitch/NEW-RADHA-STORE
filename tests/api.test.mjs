import { test } from 'node:test';
import assert from 'node:assert/strict';
import { require as load } from 'tsx/cjs/api';

// node:test runs this file in its own process. No live database or secrets.
delete process.env.DATABASE_URL;
const { NextRequest } = load('next/server', import.meta.url);
const cart = load('../src/app/api/cart/route.ts', import.meta.url);
const health = load('../src/app/api/health/route.ts', import.meta.url);
const url = 'http://localhost/api/cart';
const put = items => cart.PUT(new NextRequest(url, {
  method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(items),
}));

test('route modules load without DATABASE_URL and advertise browser-only storage', async () => {
  const response = await cart.GET(new NextRequest(url));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).storage, 'local');
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await (await health.GET()).json(), { ok: true, database: 'disabled', storage: 'local' });
});

test('blank or unusable connection settings leave both handlers in local mode', async () => {
  try {
    for (const setting of ['', '  ', 'not-a-url', 'https://invalid.example']) {
      process.env.DATABASE_URL = setting;
      assert.equal((await (await health.GET()).json()).storage, 'local');
      const read = await cart.GET(new NextRequest(url));
      const write = await put({pw28: 2});
      assert.equal(read.status, 200);
      assert.equal(write.status, 200);
      assert.equal((await read.json()).storage, 'local');
      assert.equal((await write.json()).persisted, false);
    }
  } finally { delete process.env.DATABASE_URL; }
});

test('the local endpoint never claims persistence or sets a server cart cookie', async () => {
  for (const items of [{hd01: 2, pw28: 1}, {}]) {
    const response = await put(items);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('set-cookie'), null);
    assert.deepEqual(await response.json(), {storage: 'local', persisted: false, items});
  }
});

test('reject invalid SKUs and quantities even when PostgreSQL is disabled', async () => {
  for (const invalid of [{unknown: 1}, {hd01: 0}, {hd01: 1.1}, {pw01: 1000}, [], null]) {
    assert.equal((await put(invalid)).status, 400);
  }
});
