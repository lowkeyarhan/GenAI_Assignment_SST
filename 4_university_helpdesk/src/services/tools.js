import { tool } from 'langchain';
import { z } from 'zod';
import { getUniversityInformation } from '../models/domain.js';

export function createUniversityInformationTool({
  lookup = getUniversityInformation,
  logger = console
} = {}) {
  return tool(
    async ({ topic }) => {
      logger.info?.(`[tool] get_university_information topic=${topic}`);
      return JSON.stringify(lookup(topic));
    },
    {
      name: 'get_university_information',
      description: 'Look up university policy facts before answering policy questions.',
      schema: z.object({
        topic: z.string().trim().min(1).max(80).describe('University information topic')
      })
    }
  );
}
