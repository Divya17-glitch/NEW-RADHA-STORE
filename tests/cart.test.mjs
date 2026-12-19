// Run from the project root after npm install: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { require as load } from 'tsx/cjs/api';
const { cartLines, setQuantity, validCart, subtotal, orderLink } = load('../src/lib/ordering.ts', import.meta.url);

test('update quantity and remove an item without mutating previous cart versions', () => {
  const first = setQuantity({}, 'hd01', 1);
  const second = setQuantity(first, 'hd01', 3);
  assert.deepEqual(first, {hd01: 1});
  assert.deepEqual(second, {hd01: 3});
  assert.deepEqual(setQuantity(second, 'hd01', 0), {});
  assert.deepEqual(setQuantity(second, 'hd01', 1.5), second);
  assert.deepEqual(setQuantity(second, 'not-a-product', 1), second);
  assert.equal(validCart({hd01: 0}), false);
  assert.equal(validCart({hd01: 1000}), false);
  assert.equal(validCart({hd01: 3, pw28: 1}), true);
  assert.equal(validCart([]), false);
  assert.equal(validCart(null), false);
});

test('subtotal uses unit prices and quantities in integer paise, never estimates missing prices', () => {
  // Synthetic values used only for this arithmetic test, never in the catalogue.
  const priced = [{product: {price: 0.1}, quantity: 3}, {product: {price: 4.99}, quantity: 2}];
  assert.equal(subtotal(priced), 10.28);
  assert.equal(subtotal([...priced, {product: {price: null}, quantity: 1}]), null);
  assert.equal(subtotal([]), null);
});

test('the two forms of Pyrite remain distinct in checkout and use actual catalogue prices only', () => {
  const lines = cartLines({yc28: 2, yc36: 1});
  const link = new URL(orderLink(lines));
  assert.equal(link.origin, 'https://wa.me');
  const text = link.searchParams.get('text');
  assert.match(text, /Bracelets & Neck Beads\)\nQuantity: 2/);
  assert.match(text, /Raw Rough Stone\)\nQuantity: 1/);
  assert.equal(text.includes('Subtotal:'), lines.every(line => line.product.price !== null));
});
