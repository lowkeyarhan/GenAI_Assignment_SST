import { tool } from 'langchain';
import { z } from 'zod';
import {
  calculateTotalExpenses,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateBudgetStatus
} from '../models/domain.js';

const emptySchema = z.object({}).strict();

export function createExpenseTools({ logger = console, functions = {} } = {}) {
  const total = functions.calculateTotalExpenses || calculateTotalExpenses;
  const byCategory = functions.calculateCategoryExpenses || calculateCategoryExpenses;
  const breakdown = functions.calculateExpenseBreakdown || calculateExpenseBreakdown;
  const budget = functions.calculateBudgetStatus || calculateBudgetStatus;

  return [
    tool(
      async () => {
        logger.info?.('[tool] get_total_expenses');
        return JSON.stringify({ totalExpenses: total(), currency: 'INR' });
      },
      {
        name: 'get_total_expenses',
        description: 'Calculate the total recorded expenses for the simulated month.',
        schema: emptySchema
      }
    ),
    tool(
      async ({ category }) => {
        logger.info?.(`[tool] get_category_expenses category=${category}`);
        return JSON.stringify({ ...byCategory(category), currency: 'INR' });
      },
      {
        name: 'get_category_expenses',
        description: 'Calculate one category total or report that no records exist.',
        schema: z.object({ category: z.string().trim().min(1).max(60) })
      }
    ),
    tool(
      async () => {
        logger.info?.('[tool] get_expense_breakdown');
        return JSON.stringify({ breakdown: breakdown(), currency: 'INR' });
      },
      {
        name: 'get_expense_breakdown',
        description:
          'Return deterministic spending totals grouped by category, sorted from highest to lowest.',
        schema: emptySchema
      }
    ),
    tool(
      async ({ proposedAmount }) => {
        const purchaseNote =
          proposedAmount === undefined ? '' : ` proposedAmount=${proposedAmount}`;
        logger.info?.(`[tool] get_budget_status${purchaseNote}`);
        return JSON.stringify({ ...budget(proposedAmount), currency: 'INR' });
      },
      {
        name: 'get_budget_status',
        description: 'Return the budget and balance, or check a planned INR purchase.',
        schema: z.object({ proposedAmount: z.number().finite().positive().optional() })
      }
    )
  ];
}
