import { tool } from 'langchain';
import { z } from 'zod';
import {
  searchProduct,
  filterProducts,
  checkStock,
  calculateBundleTotal
} from '../models/domain.js';

export function createShoppingTools({ logger = console, functions = {} } = {}) {
  const search = functions.searchProduct || searchProduct;
  const filter = functions.filterProducts || filterProducts;
  const stock = functions.checkStock || checkStock;
  const calculateBundle = functions.calculateBundleTotal || calculateBundleTotal;

  return [
    tool(
      async ({ productName }) => {
        logger.info?.(`[tool] search_product productName=${productName}`);
        return JSON.stringify(search(productName));
      },
      {
        name: 'search_product',
        description: 'Look up a product in the store catalogue, including price, RAM and stock.',
        schema: z.object({ productName: z.string().trim().min(1).max(100) })
      }
    ),
    tool(
      async ({ category, maxPrice, minRamGB }) => {
        const priceFilter = maxPrice ?? 'any';
        const ramFilter = minRamGB ?? 'any';
        logger.info?.(
          `[tool] filter_products category=${category} maxPrice=${priceFilter} minRamGB=${ramFilter}`
        );
        return JSON.stringify({
          products: filter({ category, maxPrice, minRamGB }),
          currency: 'INR'
        });
      },
      {
        name: 'filter_products',
        description: 'Filter products by category, maximum price and minimum RAM. Includes stock.',
        schema: z.object({
          category: z.string().trim().min(1).max(60),
          maxPrice: z.number().finite().nonnegative().optional(),
          minRamGB: z.number().finite().positive().optional()
        })
      }
    ),
    tool(
      async ({ productName }) => {
        logger.info?.(`[tool] check_stock productName=${productName}`);
        return JSON.stringify(stock(productName));
      },
      {
        name: 'check_stock',
        description: 'Check stock for one named product in the store catalogue.',
        schema: z.object({ productName: z.string().trim().min(1).max(100) })
      }
    ),
    tool(
      async ({ items, budget }) => {
        logger.info?.(
          `[tool] calculate_bundle_total items=${items.length} budget=${budget ?? 'not set'}`
        );
        return JSON.stringify(calculateBundle(items, budget));
      },
      {
        name: 'calculate_bundle_total',
        description:
          'Calculate a multi-product INR total and check the budget and available stock.',
        schema: z.object({
          items: z
            .array(
              z.object({
                productName: z.string().trim().min(1).max(100),
                quantity: z.number().int().min(1).max(50)
              })
            )
            .min(1)
            .max(10),
          budget: z.number().finite().nonnegative().optional()
        })
      }
    )
  ];
}
