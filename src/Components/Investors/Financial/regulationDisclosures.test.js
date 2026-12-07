import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRegulationDisclosures, isRegulation46Category } from './regulationDisclosures.js';

const category = 'Details under Regulation 46';
const report = (id, file_name, categories = [category], extra = {}) => ({ id, file_name, categories, ...extra });
const group = (rows, id) => rows.find((row) => row.id === id)?.reports || [];

test('the reference view belongs only to Regulation 46', () => {
  for (const label of [category, 'details under regulation46', 'Disclosures under Regulation 46 of the LODR']) assert.ok(isRegulation46Category(label));
  for (const label of ['Corporate Governance Reports', 'Share Holding Pattern', 'Regulation 47', 'Regulation 460', '']) {
    assert.equal(isRegulation46Category(label), false);
    assert.deepEqual(getRegulationDisclosures([], label), []);
  }
});

test('column D links business to Our Story and existing MOA/AOA from the Regulation 46 folder', () => {
  const moa = report('moa', 'Memorandum of Association', [category], { file_url: 'https://example.org/moa.pdf' });
  const aoa = report('aoa', 'AOA');
  const rows = getRegulationDisclosures([moa, aoa, report('unrelated', 'MOA draft', ['Other'])], category);
  assert.equal(rows[0].page, '/aboutus/about');
  assert.equal(rows.find((row) => row.id === 'page-directors').page, '/aboutus/ourteam/team');
  assert.deepEqual(group(rows, 'aa'), [aoa, moa]);
  assert.equal(group(rows, 'aa')[1].file_url, moa.file_url);
});

test('review items link actual matching documents across CMS categories, without unrelated reports', () => {
  const records = [
    report('whistle', 'Whistle Blower Policy', ['Policies']),
    report('results', 'Results 2025', ['Financial Results']),
    report('annual', 'Annual Report 2025', ['Annual Report']),
    report('return', 'MGT-7 2025', ['Annual Report']),
    report('extract', 'MGT-9 2020', ['Annual Report']),
    report('gov', 'Corporate Governance June 2025', ['Corporate Governance Reports']),
    report('shares', 'June 2025', ['Share Holding Pattern']),
  ];
  const rows = getRegulationDisclosures(records, category);
  assert.deepEqual(group(rows, 'e').map((item) => item.id), ['whistle']);
  assert.deepEqual(group(rows, 'l-ii').map((item) => item.id), ['results']);
  assert.deepEqual(group(rows, 'l-iii').map((item) => item.id), ['annual']);
  assert.deepEqual(group(rows, 'z').map((item) => item.id), ['return']);
  assert.deepEqual(group(rows, 'm').map((item) => item.id), ['shares']);
  assert.ok(!JSON.stringify(rows).includes('gov'));
  assert.ok(!rows.some((row) => row.id === 'za'));
});

test('keeps all revisions, HTML, unavailable and unmatched folder records without mutations', () => {
  const records = [
    report('older', 'MOA', [category], { file_date: '2020-01-01' }),
    report('latest', 'MOA', [category], { file_date: '2025-01-01' }),
    report('html', 'HTML disclosure', [category], { html_content: '<p>Information</p>' }),
    report('missing', 'Unavailable disclosure'),
  ];
  const before = JSON.stringify(records);
  const rows = getRegulationDisclosures(records, category);
  assert.deepEqual(group(rows, 'aa').map((item) => item.id), ['latest', 'older']);
  assert.equal(rows.find((row) => row.id === 'document-html').report, records[2]);
  assert.equal(rows.find((row) => row.id === 'document-missing').report, records[3]);
  assert.ok(!rows.some((row) => row.id === 'document-latest'));
  assert.equal(JSON.stringify(records), before);
  assert.ok(!JSON.stringify(rows).includes('sourceNA'));
});
