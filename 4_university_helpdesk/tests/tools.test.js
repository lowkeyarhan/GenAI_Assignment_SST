import test from 'node:test';
import assert from 'node:assert/strict';
import { createUniversityInformationTool } from '../src/services/tools.js';

test('custom tool returns policy data and records execution', async () => {
  const logs = [];
  const lookupTool = createUniversityInformationTool({
    logger: { info: (message) => logs.push(message) }
  });
  const result = JSON.parse(await lookupTool.invoke({ topic: 'library' }));
  assert.equal(result.found, true);
  assert.match(result.information, /8 AM to 10 PM/);
  assert.equal(logs.length, 1);
});

test('custom tool safely represents unknown topics', async () => {
  const lookupTool = createUniversityInformationTool({ logger: { info() {} } });
  const result = JSON.parse(await lookupTool.invoke({ topic: 'hostel wifi' }));
  assert.equal(result.found, false);
});
