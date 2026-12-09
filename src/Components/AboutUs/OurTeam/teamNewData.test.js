import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getTeamCard, loadTeamMembers } from './teamNewData.js';

test('Team-New uses the original model, index order and every published member', async () => {
  const members = Array.from({ length: 105 }, (_, index) => ({ sys: { id: String(index) }, fields: { name: `Member ${index}` } }));
  const queries = [];
  const result = await loadTeamMembers({ getEntries: async (query) => {
    queries.push(query);
    return { items: members.slice(query.skip, query.skip + query.limit), total: members.length };
  } });
  assert.deepEqual(result, members);
  assert.deepEqual(queries.map((query) => query.skip), [0, 100]);
  assert.ok(queries.every((query) => query.content_type === 'managementTeam' && query.order === 'fields.index'));
});

test('cards expose only existing name, designation and image; handle incomplete assets', () => {
  assert.deepEqual(getTeamCard({ fields: { name: ' Ravi ', designation: 'Managing Director', memberImage: { fields: { file: { url: '//images.ctfassets.net/test.jpg' } } }, experience: 40 } }), {
    name: 'Ravi', designation: 'Managing Director', image: 'https://images.ctfassets.net/test.jpg',
  });
  assert.deepEqual(getTeamCard({ fields: {} }), { name: 'Team member', designation: '', image: null });
  assert.equal(getTeamCard({ fields: { memberImage: {} } }).image, null);
  assert.equal(getTeamCard({ fields: { memberImage: { fields: { file: { url: 'javascript:bad' } } } } }).image, null);
});

test('empty published team is valid; incomplete and failed responses do not show partial data', async () => {
  assert.deepEqual(await loadTeamMembers({ getEntries: async () => ({ items: [], total: 0 }) }), []);
  await assert.rejects(loadTeamMembers({ getEntries: async () => ({ items: [], total: 1 }) }));
  await assert.rejects(loadTeamMembers({ getEntries: async () => { throw new Error('network'); } }));
});
