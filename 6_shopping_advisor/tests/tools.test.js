import test from 'node:test';
import assert from 'node:assert/strict';
import { createShoppingTools } from '../src/services/tools.js';

test('exposes catalogue tools with deterministic results', async () => {
  const logs = [];
  const [search, filter, stock, bundle] = createShoppingTools({
    logger: { info: (line) => logs.push(line) }
  });

  const product = JSON.parse(await search.invoke({ productName: 'ASUS Vivobook' }));
  const filtered = JSON.parse(
    await filter.invoke({ category: 'laptop', maxPrice: 60_000, minRamGB: 16 })
  );
  const availability = JSON.parse(await stock.invoke({ productName: 'Dell Inspiron' }));
  const total = JSON.parse(
    await bundle.invoke({
      items: [
        { productName: 'ASUS Vivobook', quantity: 1 },
        { productName: 'Logitech Mouse', quantity: 1 }
      ],
      budget: 60_000
    })
  );

  assert.equal(product.product.price, 55_000);
  assert.equal(filtered.products.length, 2);
  assert.equal(availability.inStock, false);
  assert.equal(total.total, 56_500);
  assert.equal(total.canPurchase, true);
  assert.equal(logs.length, 4);
});
