import { categoryKey } from './financialData.js';
import { getReportCategories } from './financialCatalog.js';

// The workbook is a layout reference only. Disclosure rows come exclusively
// from the published CMS records in the selected Regulation 46 category.
export const isRegulation46Category = (category) => /\bregulation\s*46\b/i.test(category);

export function getRegulationDisclosures(reports, category) {
  if (!isRegulation46Category(category)) return [];
  const key = categoryKey(category);
  return reports.filter((report) => getReportCategories(report).some((label) => categoryKey(label) === key))
    .sort((a, b) => (Date.parse(b.file_date) || 0) - (Date.parse(a.file_date) || 0)
      || a.file_name.localeCompare(b.file_name, 'en', { sensitivity: 'base' }));
}
