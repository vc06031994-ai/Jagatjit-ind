import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRegulationDisclosures, isRegulation46Category } from './regulationDisclosures.js';

const category = 'Details under Regulation 46';
const report = (id, file_name, categories = [category], extra = {}) => ({ id, file_name, categories, ...extra });

test('the spreadsheet-style view belongs only to Regulation 46', () => {
  for (const label of ['Details under Regulation 46', 'details under regulation46', 'Disclosures under Regulation 46 of the LODR']) {
    assert.equal(isRegulation46Category(label), true, label);
  }
  for (const label of ['Corporate Governance Reports', 'Share Holding Pattern', 'Regulation 47', 'Regulation 460', '']) {
    assert.equal(isRegulation46Category(label), false, label);
  }
});

test('rows are actual selected CMS records, not sheet requirements or inferred matches', () => {
  const records = [
    report('moa', 'Current company MOA'),
    report('new', 'A newly published company disclosure'),
    report('policy', 'Whistle Blower Policy', ['Policies']),
    report('gov', 'Corporate Governance June 2025', ['Corporate Governance Reports']),
    report('other', 'Other Regulation 46 record', ['Disclosures under Regulation 46']),
  ];
  assert.deepEqual(getRegulationDisclosures(records, category).map((item) => item.id), ['new', 'moa']);
  assert.deepEqual(getRegulationDisclosures(records, 'Corporate Governance Reports'), []);
  assert.equal(getRegulationDisclosures([], category).length, 0);
});

test('preserves original file URLs, HTML-only records, missing files, and undated documents', () => {
  const records = [
    report('file', 'Uploaded document', [category], { file_url: 'https://example.org/a.pdf', file_date: '2025-06-30' }),
    report('html', 'HTML disclosure', [category], { html_content: '<table><tr><td>Company information</td></tr></table>' }),
    report('missing', 'Unavailable disclosure'),
    report('multi', 'Multi category record', ['Policies', ' details UNDER Regulation 46 ']),
  ];
  const original = JSON.stringify(records);
  const rows = getRegulationDisclosures(records, category);
  assert.equal(rows.length, 4);
  assert.equal(rows[0], records[0]);
  assert.equal(rows.find((item) => item.id === 'html').html_content, records[1].html_content);
  assert.equal(rows.find((item) => item.id === 'file').file_url, records[0].file_url);
  assert.equal(JSON.stringify(records), original);
  assert.ok(!rows.some((item) => Object.hasOwn(item, 'sourceNA')));
});

test('newest documents are first without dropping revisions with the same title', () => {
  const records = [
    report('older', 'MOA', [category], { file_date: '2020-01-01' }),
    report('latest', 'MOA', [category], { file_date: '2025-01-01' }),
    report('undated', 'Other document'),
  ];
  assert.deepEqual(getRegulationDisclosures(records, category).map((item) => item.id), ['latest', 'older', 'undated']);
});
