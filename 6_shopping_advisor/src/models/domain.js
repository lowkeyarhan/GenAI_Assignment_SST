import { products } from './data.js';

function normalize(value) {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, ' ') : '';
}

export function parseRamGB(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*GB$/i);
  return match ? Number(match[1]) : null;
}

export function searchProduct(productName, catalogue = products) {
  const query = normalize(productName);
  if (!query) return { found: false, product: null };
  const product =
    catalogue.find((item) => normalize(item.name) === query) ||
    catalogue.find((item) => normalize(item.name).includes(query));
  return { found: Boolean(product), product: product ? { ...product } : null };
}

export function filterProducts({ category, maxPrice, minRamGB }, catalogue = products) {
  const normalizedCategory = normalize(category);
  if (!normalizedCategory) throw new TypeError('category is required.');
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new RangeError('maxPrice must be a non-negative finite number.');
  }
  if (minRamGB !== undefined && (!Number.isFinite(minRamGB) || minRamGB <= 0)) {
    throw new RangeError('minRamGB must be a positive finite number.');
  }

  return catalogue
    .filter((product) => {
      if (normalize(product.category) !== normalizedCategory) return false;
      if (maxPrice !== undefined && product.price > maxPrice) return false;
      if (minRamGB !== undefined) {
        const ram = parseRamGB(product.ram);
        if (ram === null || ram < minRamGB) return false;
      }
      return true;
    })
    .map((product) => ({ ...product }));
}

export function checkStock(productName, catalogue = products) {
  const result = searchProduct(productName, catalogue);
  if (!result.found) return { found: false, productName, inStock: false, stock: 0 };
  return {
    found: true,
    productName: result.product.name,
    inStock: result.product.stock > 0,
    stock: result.product.stock
  };
}

export function calculateBundleTotal(items, budget, catalogue = products) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new TypeError('At least one bundle item is required.');
  }

  if (budget !== undefined && (!Number.isFinite(budget) || budget < 0)) {
    throw new RangeError('budget must be a non-negative finite number.');
  }

  const lineItems = items.map(({ productName, quantity }) => {
    if (typeof productName !== 'string' || !productName.trim()) {
      throw new TypeError('Each bundle item needs a productName.');
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new RangeError('Each quantity must be an integer between 1 and 50.');
    }

    const result = searchProduct(productName, catalogue);
    if (!result.found) {
      return {
        productName,
        quantity,
        found: false,
        availableStock: 0,
        lineTotal: null
      };
    }

    const product = result.product;
    return {
      productId: product.id,
      productName: product.name,
      quantity,
      found: true,
      unitPrice: product.price,
      availableStock: product.stock,
      lineTotal: product.price * quantity
    };
  });

  // If the same product appears more than once, check the combined quantity against stock.
  const quantityByProduct = new Map();
  for (const item of lineItems) {
    if (item.found) {
      const currentQuantity = quantityByProduct.get(item.productId) || 0;
      quantityByProduct.set(item.productId, currentQuantity + item.quantity);
    }
  }

  for (const item of lineItems) {
    if (item.found) {
      item.requiredQuantity = quantityByProduct.get(item.productId);
      item.enoughStock = item.availableStock >= item.requiredQuantity;
      delete item.productId;
    }
  }

  const everyProductFound = lineItems.every((item) => item.found);
  const total = lineItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
  const enoughStock = everyProductFound && lineItems.every((item) => item.enoughStock);
  const withinBudget = budget === undefined || !everyProductFound ? null : total <= budget;

  return {
    items: lineItems,
    total,
    currency: 'INR',
    budget: budget ?? null,
    withinBudget,
    enoughStock,
    canPurchase: enoughStock && withinBudget !== false
  };
}
