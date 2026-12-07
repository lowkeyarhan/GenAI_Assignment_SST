import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRamGB,
  searchProduct,
  filterProducts,
  checkStock,
  calculateBundleTotal
} from '../src/domain.js';

test('parses RAM safely', () => {
  assert.equal(parseRamGB('16GB'), 16);
  assert.equal(parseRamGB('8 gb'), 8);
  assert.equal(parseRamGB(undefined), null);
  assert.equal(parseRamGB('unknown'), null);
});

test('finds products by normalized names', () => {
  assert.equal(searchProduct(' asus vivobook ').product.price, 55_000);
  assert.equal(searchProduct('unknown item').found, false);
});

test('applies inclusive maximum price and minimum RAM', () => {
  const matches = filterProducts({ category: 'laptop', maxPrice: 60_000, minRamGB: 16 });
  assert.deepEqual(matches.map((item) => item.name), ['ASUS Vivobook', 'Dell Inspiron']);
  assert.equal(matches[1].stock, 0);
  assert.equal(filterProducts({ category: 'laptop', maxPrice: 55_000 }).length, 2);
  assert.equal(filterProducts({ category: 'accessories', minRamGB: 8 }).length, 0);
});

test('checks stock and unknown products', () => {
  assert.deepEqual(checkStock('Dell Inspiron'), {
    found: true,
    productName: 'Dell Inspiron',
    inStock: false,
    stock: 0
  });
  assert.equal(checkStock('no such product').found, false);
});


test('calculates a bundle total and checks the budget', () => {
  const result = calculateBundleTotal(
    [
      { productName: 'ASUS Vivobook', quantity: 1 },
      { productName: 'Logitech Mouse', quantity: 1 }
    ],
    60_000
  );

  assert.equal(result.total, 56_500);
  assert.equal(result.withinBudget, true);
  assert.equal(result.enoughStock, true);
  assert.equal(result.canPurchase, true);
});

test('does not mark a bundle purchasable when stock is insufficient', () => {
  const result = calculateBundleTotal(
    [{ productName: 'Dell Inspiron', quantity: 1 }],
    70_000
  );

  assert.equal(result.enoughStock, false);
  assert.equal(result.canPurchase, false);
});

test('does not mark an unknown product bundle purchasable', () => {
  const result = calculateBundleTotal(
    [{ productName: 'Unknown laptop', quantity: 1 }],
    70_000
  );

  assert.equal(result.items[0].found, false);
  assert.equal(result.withinBudget, null);
  assert.equal(result.canPurchase, false);
});


test('checks combined stock when the same product appears more than once', () => {
  const result = calculateBundleTotal([
    { productName: 'ASUS Vivobook', quantity: 3 },
    { productName: 'ASUS Vivobook', quantity: 3 }
  ]);

  assert.equal(result.total, 330_000);
  assert.equal(result.items[0].requiredQuantity, 6);
  assert.equal(result.enoughStock, false);
  assert.equal(result.canPurchase, false);
});
