import test from 'node:test';
import assert from 'node:assert/strict';
import { createSupportService, validateSupportRequest } from '../src/services/supportService.js';

const valid = { customerName: 'Rahul', complaint: 'Damaged product', tone: 'professional' };

test('validates required customer fields and tone', () => {
  assert.equal(validateSupportRequest(valid), null);
  assert.match(validateSupportRequest({ ...valid, complaint: '  ' }), /complaint/);
  assert.match(validateSupportRequest({ ...valid, tone: 'angry' }), /tone/);
  assert.match(validateSupportRequest(null), /JSON object/);
});

test('invokes the injected model and extracts only textual content', async () => {
  let calls = 0;
  const service = createSupportService({
    model: {
      invoke: async (prompt) => {
        calls += 1;
        assert.equal(prompt[0].getType(), 'system');
        assert.match(prompt[0].content, /replacement after verification/i);
        assert.equal(prompt[1].getType(), 'human');
        assert.match(prompt[1].content, /Damaged product/);
        assert.match(prompt[1].content, /professional/);
        return { content: 'We are sorry. We can arrange a replacement after verification.' };
      }
    }
  });
  const answer = await service.execute(valid);
  assert.equal(answer, 'We are sorry. We can arrange a replacement after verification.');
  assert.equal(calls, 1);
});

test('converts empty or failed model responses into upstream failures', async () => {
  const empty = createSupportService({ model: { invoke: async () => ({ content: '' }) } });
  await assert.rejects(() => empty.execute(valid), { status: 502, code: 'UPSTREAM_AI_ERROR' });
  const failed = createSupportService({
    model: {
      invoke: async () => {
        throw new Error('secret provider trace');
      }
    }
  });
  await assert.rejects(() => failed.execute(valid), { status: 502, code: 'UPSTREAM_AI_ERROR' });
});
