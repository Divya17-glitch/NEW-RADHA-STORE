import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { require as load } from 'tsx/cjs/api';
const { products, categories, matchesSearch } = load('../src/lib/catalog.ts', import.meta.url);
const { store } = load('../src/lib/store.ts', import.meta.url);
const { productView } = load('../src/lib/product-views.ts', import.meta.url);
const original = JSON.parse(readFileSync('assets/image-manifest.json', 'utf8'));

test('all 158 source images and the build-time recovery copy are byte-for-byte intact', () => {
  const backup = JSON.parse(readFileSync('assets/original-images.b64', 'utf8'));
  assert.equal(Object.keys(original).length, 158);
  assert.deepEqual(Object.keys(backup).sort(), Object.keys(original).sort());
  for (const [file, record] of Object.entries(original)) {
    const bytes = readFileSync(file);
    assert.equal(bytes.length, record.bytes, file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256, file);
    assert.ok(bytes.equals(Buffer.from(backup[file], 'base64')), file);
  }
});

test('each product, gallery photo and collection still resolves to its original image', () => {
  for (const p of products) {
    const entry = original[`public${p.image}`];
    assert.equal(entry.sku, p.id);
    assert.equal(entry.name, p.name);
    assert.equal(entry.category, p.categoryId);
    assert.equal(entry.subcategory, p.subcategoryId);
  }
  for (const c of categories) assert.equal(original[`public${c.image}`].category, c.id);
  for (const g of store.gallery) assert.equal(original[`public${g.src}`].gallery, g.alt);
});

test('interactive products retain their original images and searchable names', () => {
  const views = products.filter(p => productView(p.id));
  assert.deepEqual(views.map(p => p.id), ['pw28', 'pw29', 'pw31']);
  for (const p of views) {
    assert.equal(p.image, `/products/${p.id}.webp`);
    assert.deepEqual(products.filter(item => matchesSearch(item, productView(p.id).title)), [p]);
  }
});
