import { categoryKey } from './financialData.js';
import { getReportCategories } from './financialCatalog.js';

export const isRegulation46Category = (category) => /\bregulation\s*46\b/i.test(category);

// Column D (JIL Remarks) is implementation guidance, not public content.
// Only the marked linking/review items are mapped here. Published document
// content always comes from the CMS; no spreadsheet N/A or remarks are imported.
const REVIEW_LINKS = [
  { id: 'aa', label: 'Memorandum of Association and Articles of Association', inFolder: true, pattern: /memorandum of association|articles of association|\bmoa\b|\baoa\b/i },
  { id: 'b', label: 'Terms and conditions of appointment of independent directors', pattern: /terms.*appointment.*independent|appointment.*independent.*director/i },
  { id: 'c', label: 'Composition of Board and its Committees', categories: ['composition of board and its committees'], pattern: /composition.*committee|committee.*composition/i },
  { id: 'd', label: 'Code of Conduct', pattern: /code of conduct/i },
  { id: 'e', label: 'Vigil Mechanism / Whistle Blower Policy', pattern: /vigil mechanism|whistle.*blow/i },
  { id: 'l-i', label: 'Notices of Board Meetings for Financial Results', pattern: /(?:notice|intimation).*board.*meeting.*(?:financial|results)|board.*meeting.*(?:notice|intimation).*(?:financial|results)|(?:financial|results).*(?:notice|intimation).*board.*meeting/i },
  { id: 'l-ii', label: 'Financial Results', categories: ['quarterly financial results', 'financial results'], pattern: /(?:quarterly|financial).*results?/i },
  { id: 'l-iii', label: 'Annual Reports', categories: ['annual report', 'annual reports'], pattern: /annual reports?/i, exclude: /\bmgt[\s-]*\d|annual return/i },
  { id: 'm', label: 'Shareholding Pattern', categories: ['share holding pattern', 'shareholding pattern'], pattern: /share\s*holding.*pattern/i },
  { id: 's', label: 'Accounts of Subsidiary Companies', categories: ['accounts of subsidiary companies'], pattern: /subsidiar.*(?:account|financial)|(?:account|financial).*subsidiar/i },
  { id: 'u', label: 'Policy for Determination of Materiality', pattern: /polic.*materiality|materiality.*polic/i },
  { id: 'z', label: 'Annual Returns / MGT-7', categories: ['mgt-7', 'mgt-7a'], pattern: /\bmgt[\s-]*7a?\b|annual return/i, exclude: /\bmgt[\s-]*9\b/i },
  { id: 'za', label: 'Employee Benefit Scheme Documents', pattern: /employee.*(?:benefit|stock|option|scheme)|\besop\b/i },
];

const inCategory = (report, key) => getReportCategories(report).some((label) => categoryKey(label) === key);
const newestFirst = (a, b) => (Date.parse(b.file_date) || 0) - (Date.parse(a.file_date) || 0)
  || (a.file_name || '').localeCompare(b.file_name || '', 'en', { sensitivity: 'base' });

export function getRegulationDisclosures(reports, category) {
  if (!isRegulation46Category(category)) return [];
  const key = categoryKey(category);
  const folderReports = reports.filter((report) => inCategory(report, key)).sort(newestFirst);
  const rows = [{ id: 'page-business', label: 'Details of Business', page: '/aboutus/about' }];
  const covered = new Set();
  for (const rule of REVIEW_LINKS) {
    const matches = (rule.inFolder ? folderReports : reports).filter((report) => {
      const text = `${report.file_name || ''} ${report.file_description || ''}`;
      if (rule.exclude?.test(text)) return false;
      return rule.pattern.test(text) || rule.categories?.some((label) => inCategory(report, label));
    }).sort(newestFirst);
    if (matches.length) {
      rows.push({ id: rule.id, label: rule.label, reports: matches });
      matches.forEach((report) => covered.add(report));
    }
    if (rule.id === 'aa') {
      rows.push({ id: 'page-directors', label: 'Board of Directors — Profiles', page: '/aboutus/ourteam/team' });
    }
  }
  // Preserve every folder record, including new disclosures not listed in the
  // reference and records without a file/date. Never silently hide originals.
  folderReports.filter((report) => !covered.has(report)).forEach((report, index) => {
    rows.push({ id: `document-${report.id || index}`, label: report.file_name, report });
  });
  return rows;
}
