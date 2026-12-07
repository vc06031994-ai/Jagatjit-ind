import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPLIANCE_REQUIREMENTS as rows, getRequirementReports, isGovernanceCategory } from './complianceRequirements.js';
import { groupFinancialReports } from './financialPeriods.js';

const requirement = (id) => rows.find((row) => row.id === id);
const report = (id, file_name, categories = ['Policies']) => ({ id, file_name, categories, category_name: categories.join(' '), file_date: '2025-08-10' });

test('all 33 sheet rows are unique, including the financial heading and supplied N/A rows', () => {
  assert.equal(rows.length, 33);
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
  assert.deepEqual(rows.filter((row) => row.sourceNA).map((row) => row.id), ['o', 'p', 'x', 'y']);
  assert.deepEqual(rows.filter((row) => row.heading).map((row) => row.id), ['l']);
  assert.ok(rows.every((row) => !/Milkfood|JIL Remarks|To check and update/.test(JSON.stringify(row))));
});

test('only Corporate Governance opens the compliance index, not Share Holding Pattern', () => {
  assert.equal(isGovernanceCategory('corporate governance reports'), true);
  assert.equal(isGovernanceCategory('share holding pattern'), false);
});

test('requirements match specific policies, not every file in a broad category', () => {
  const reports = [report('vigil', 'Whistle Blower Policy'), report('related', 'Policy on Related Party Transactions'), report('other', 'Other Policy')];
  assert.deepEqual(getRequirementReports(requirement('e'), reports).map((row) => row.id), ['vigil']);
  assert.deepEqual(getRequirementReports(requirement('g'), reports).map((row) => row.id), ['related']);
  assert.deepEqual(getRequirementReports(requirement('aa'), reports), []);
  assert.deepEqual(getRequirementReports(undefined, reports), []);
});

test('annual reports and annual returns remain separate even under legacy source categories', () => {
  const reports = [report('annual', 'Annual Report 2024-25', ['Annual Report']), report('mgt', 'Form MGT 7 2025', ['Annual Report'])];
  assert.deepEqual(getRequirementReports(requirement('l-iii'), reports).map((row) => row.id), ['annual']);
  assert.deepEqual(getRequirementReports(requirement('z'), reports).map((row) => row.id), ['mgt']);
});

test('Click here targets preserve all matching reporting periods and revisions', () => {
  const reports = [report('a', 'Shareholding Pattern - June 2025', ['Share Holding Pattern']), report('b', 'Revised Shareholding Pattern - June 2025', ['Share Holding Pattern']), report('c', 'Financial Results - June 2025', ['Quarterly Financial Results'])];
  const matched = getRequirementReports(requirement('m'), reports);
  assert.equal(matched.length, 2);
  const groups = groupFinancialReports(matched);
  assert.equal(groups.quarterly[0].year, '2025-26');
  assert.equal(groups.quarterly[0].quarters[0].length, 2);
  assert.equal(getRequirementReports(requirement('l-ii'), reports)[0].id, 'c');
});

test('heading, page links, and source N/A never link to unrelated archive documents', () => {
  const reports = [report('all', 'Annual report and dividend distribution policy')];
  for (const id of ['a', 'ab', 'l', 'o', 'p', 'x', 'y']) assert.deepEqual(getRequirementReports(requirement(id), reports), []);
});

test('abbreviations and numeric regulation patterns work outside dedicated categories', () => {
  const reports = [report('moa', 'MOA and AOA'), report('holding', 'Shareholding Pattern June 2025'), report('mgt7', 'MGT-7 Filing'), report('mgt9', 'MGT-9 extract of annual return'), report('reg47', 'Publication under Regulation 47')];
  assert.deepEqual(getRequirementReports(requirement('aa'), reports).map((row) => row.id), ['moa']);
  assert.deepEqual(getRequirementReports(requirement('m'), reports).map((row) => row.id), ['holding']);
  assert.deepEqual(getRequirementReports(requirement('z'), reports).map((row) => row.id), ['mgt7']);
  assert.deepEqual(getRequirementReports(requirement('q'), reports).map((row) => row.id), ['reg47']);
});
