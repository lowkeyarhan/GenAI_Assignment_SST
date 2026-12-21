import { tool } from 'langchain';
import { TavilySearch } from '@langchain/tavily';
import { z } from 'zod';

export function createSearchTool({ tavilySearch, logger = console }) {
  const client =
    tavilySearch ||
    new TavilySearch({
      maxResults: 5,
      searchDepth: 'basic',
      includeRawContent: false
    });

  return tool(
    async ({ query }) => {
      logger.info?.(`[tool] tavily_search query=${query.slice(0, 180)}`);

      try {
        const result = await client.invoke({ query });
        return JSON.stringify(result);
      } catch (error) {
        logger.warn?.(`[tool] tavily_search failed: ${error?.message || 'unknown error'}`);
        return JSON.stringify({
          error: 'External search is unavailable. Do not invent research or source URLs.'
        });
      }
    },
    {
      name: 'tavily_search',
      description:
        'Search current job listings and role requirements for the requested role and location.',
      schema: z.object({
        query: z
          .string()
          .min(5)
          .max(500)
          .describe('A focused search query for current job requirements')
      })
    }
  );
}
