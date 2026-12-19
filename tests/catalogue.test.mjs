// Run from the project root after npm install: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { require as load } from 'tsx/cjs/api';
const { byId, categories, products, subcategories, subcategoryFilters, inSubcategory, matchesSearch } = load('../src/lib/catalog.ts', import.meta.url);
const { store } = load('../src/lib/store.ts', import.meta.url);

const group = id => products.filter(p => inSubcategory(p, id));
const search = query => products.filter(p => matchesSearch(p, query));

test('the full catalogue contains the specified quantities, with unique records', () => {
  assert.equal(categories.length, 7);
  assert.equal(subcategories.length, 16);
  assert.equal(new Set(subcategoryFilters.map(s => s.id)).size, 20);
  assert.deepEqual(categories.map(c => products.filter(p => p.categoryId === c.id).length), [15,24,10,40,8,4,37]);
  assert.equal(byId.size, 138);
  assert.equal(products.length, byId.size);
  assert.equal(new Set(products.map(p => p.image)).size, products.length);
  for (const p of products) {
    assert.ok(existsSync(`public${p.image}`), p.id);
    assert.ok(p.description && p.name && p.whatsAppLabel.includes(p.name));
    assert.equal(subcategories.find(s => s.id === p.subcategoryId)?.categoryId, p.categoryId);
  }
});

test('all editorial, gallery and hero assets are available locally', () => {
  const files = [
    ...categories.map(c => c.image), ...store.gallery.map(g => g.src),
    '/collections/about.webp', '/images/diya.webp', '/images/diya-small.webp',
    '/images/aura.svg', '/images/atmosphere.webp',
  ];
  for (const file of files) assert.ok(existsSync(`public${file}`), file);
  assert.ok(existsSync('src/app/icon.svg'));
});

test('all supplied subcategories render once and child filters partition their parent', () => {
  assert.deepEqual(subcategories.flatMap(s => group(s.id)), products);
  for (const s of subcategoryFilters) {
    const items = group(s.id);
    assert.ok(items.length > 0);
    assert.ok(items.every(p => p.categoryId === s.categoryId));
    const children = subcategoryFilters.filter(child => child.parentId === s.id);
    if (children.length) assert.deepEqual(children.flatMap(child => group(child.id)).map(p => p.id).sort(), items.map(p => p.id).sort());
  }
});

test('form and audience variants stay distinct, with no extra bell or misplaced idols', () => {
  for (const stone of ['Pyrite', 'Rose Quartz']) {
    assert.deepEqual(search(stone).map(p => p.subcategoryName), ['Bracelets & Neck Beads', 'Raw Rough Stone']);
  }
  assert.deepEqual(search('Linen Pants').map(p => p.subcategoryName), ['Men','Women']);
  assert.equal(group('god-idols').length, 24);
  assert.ok(group('god-idols').every(p => p.categoryName === 'Puja & Worship'));
  assert.deepEqual(search('bell').map(p => p.name), ['Hand Bell-Ghanti']);
  assert.equal(search('Dhoop Kone').length, 2);
  assert.equal(search('Dhoop Kone Stand').length, 1);
  assert.equal(search('Dhoopa Kone').length, 1);
});

test('search understands categories, subcategories, partial words and punctuation', () => {
  assert.equal(search('PUJA & Worship').length, 40);
  assert.equal(search('Wall and Table').length, 5);
  assert.equal(search('Men').length, 7);
  assert.equal(search('WoMen kurti').length, 3);
  assert.equal(search('quart').length, 3);
  assert.equal(search('notinthecatalog').length, 0);
});
