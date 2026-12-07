import { getReportCategories } from './financialCatalog.js';

// Transcribed from the client's Regulation 46 Requirements.xlsx (Sheet1).
// Internal JIL remarks and unrelated reference-company text are not public data.
export const COMPLIANCE_REQUIREMENTS = [
  { id: 'a', text: 'Details of its business', page: '/aboutus/about' },
  { id: 'aa', text: 'Memorandum of Association and Articles of Association', terms: ['memorandum of association', 'articles of association', '\\bmoa\\b', '\\baoa\\b'] },
  { id: 'ab', text: 'Brief profile of board of directors including directorship and full-time positions in body corporates', page: '/aboutus/ourteam' },
  { id: 'b', text: 'Terms and conditions of appointment of independent directors', terms: ['terms.*appointment.*independent', 'appointment.*independent.*director'] },
  { id: 'c', text: 'Composition of various committees of board of directors', categories: ['composition of board and its committees'], terms: ['composition.*committee', 'committee.*composition'] },
  { id: 'd', text: 'Code of conduct of board of directors and senior management personnel', terms: ['code of conduct'] },
  { id: 'e', text: 'Details of establishment of vigil mechanism / Whistle Blower policy', terms: ['vigil mechanism', 'whistle.*blow'] },
  { id: 'f', text: 'Criteria of making payments to non-executive directors', terms: ['payment.*non.?executive', 'remuneration.*non.?executive'] },
  { id: 'g', text: 'Policy on dealing with related party transactions', terms: ['polic.*related party', 'related party.*polic'] },
  { id: 'h', text: 'Policy for determining material subsidiaries', terms: ['polic.*material.*subsidiar', 'material.*subsidiar.*polic'] },
  { id: 'i', text: 'Details of familiarization programmes imparted to independent directors', terms: ['familiari[sz]ation'] },
  { id: 'j', text: 'The email address for grievance redressal and other relevant details', terms: ['grievance.*(?:email|e-mail|contact)', '(?:email|e-mail|contact).*grievance'] },
  { id: 'k', text: 'Contact information of the designated officials of the listed entity who are responsible for assisting and handling investor grievances', terms: ['investor.*(?:contact|grievance.*officer)', 'contact.*investor', 'compliance officer'] },
  { id: 'l', text: 'Financial information including', heading: true },
  { id: 'l-i', clause: 'l(i)', text: 'Notice of meeting of the board of directors where financial results shall be discussed', terms: ['(?:notice|intimation).*board.*meeting', 'board.*meeting.*(?:notice|intimation)'] },
  { id: 'l-ii', clause: 'l(ii)', text: 'Financial results, on conclusion of the meeting of the board of directors where the financial results were approved', categories: ['quarterly financial results', 'financial results'], terms: ['(?:quarterly|financial).*results?'] },
  { id: 'l-iii', clause: 'l(iii)', text: 'Complete copy of the annual report including balance sheet, profit and loss account, directors report, corporate governance report etc.', categories: ['annual report', 'annual reports'], terms: ['annual report'], exclude: '\\bmgt[\\s-]*\\d|annual return' },
  { id: 'm', text: 'Shareholding pattern', categories: ['share holding pattern', 'shareholding pattern'], terms: ['share\\s*holding.*pattern'] },
  { id: 'n', text: 'Details of agreements entered into with the media companies and/or their associates, etc.', terms: ['agreement.*media', 'media.*agreement'] },
  { id: 'o', text: 'Schedule of analysts or institutional investors meet (excluding the date of the intimation and the date of the meet)', sourceNA: true },
  { id: 'oa', text: 'Audio recordings, video recordings, if any, and transcripts of post earnings or quarterly calls, by whatever name called, conducted physically or through digital means', terms: ['earnings.*(?:call|transcript|recording)', '(?:audio|video).*recording', 'quarterly.*call', 'transcript'] },
  { id: 'p', text: 'New name and the old name of the listed entity for a continuous period of one year, from the date of the last name change', sourceNA: true },
  { id: 'q', text: 'Items in sub-regulation (1) of regulation 47', categories: ['advertisements', 'newspaper publications'], terms: ['newspaper', 'advertisement', 'regulation\\s*47'] },
  { id: 'r', text: 'All credit ratings obtained by the entity for all its outstanding instruments, updated immediately as and when there is any revision in any of the ratings', terms: ['credit rating'] },
  { id: 's', text: 'Separate audited financial statements of each subsidiary of the listed entity in respect of a relevant financial year', categories: ['accounts of subsidiary companies'], terms: ['subsidiar.*(?:account|financial)', '(?:account|financial).*subsidiar'] },
  { id: 't', text: 'Secretarial compliance report as per sub-regulation (2) of regulation 24A of these regulations', categories: ['secretarial compliance', 'secretarial compliance report'], terms: ['secretarial compliance'] },
  { id: 'u', text: 'Disclosure of the policy for determination of materiality of events or information required under clause (ii), sub-regulation (4) of regulation 30 of these regulations', terms: ['polic.*materiality', 'materiality.*polic'] },
  { id: 'v', text: 'Disclosure of contact details of key managerial personnel who are authorized for the purpose of determining materiality of an event or information and for the purpose of making disclosures to stock exchanges as required under sub-regulation (5) of regulation 30 of these regulations', terms: ['(?:contact|authori[sz]).*(?:materiality|key managerial)', 'key managerial.*(?:contact|authori[sz])'] },
  { id: 'w', text: 'Disclosures under sub-regulation (8) of regulation 30 of these regulations', categories: ['corporate announcements', 'intimation to stock exchange'], terms: ['regulation\\s*30', 'material.*(?:event|disclosure)'] },
  { id: 'x', text: 'Statements of deviations or variations as specified in regulation 32 of these regulations', sourceNA: true },
  { id: 'y', text: 'Dividend distribution policy by listed entities based on market capitalization as specified in sub-regulation (1) of regulation 43A', sourceNA: true },
  { id: 'z', text: 'Annual return as provided under section 92 of the Companies Act, 2013 and the rules made thereunder', exclude: '\\bmgt[\\s-]*9\\b', categories: ['mgt-7', 'mgt-7a'], terms: ['\\bmgt[\\s-]*7a?\\b', 'annual return'] },
  { id: 'za', text: 'Employee Benefit Scheme Documents', terms: ['employee.*(?:benefit|stock|option|scheme)', '\\besop\\b'] },
];

export const isGovernanceCategory = (category) => /corporate\s+governance/i.test(category);

// Link only to matching published records, not a broad Policies/Regulation 46
// folder which could imply the required document is present when it is not.
export function getRequirementReports(requirement, reports) {
  if (!requirement || requirement.heading || requirement.page || requirement.sourceNA) return [];
  return reports.filter((report) => {
    const text = `${report.file_name || ''} ${report.file_description || ''}`;
    if (requirement.exclude && new RegExp(requirement.exclude, 'i').test(text)) return false;
    const categories = getReportCategories(report).map((label) => label.trim().replace(/\s+/g, ' ').toLowerCase());
    return requirement.categories?.some((label) => categories.includes(label))
      || requirement.terms?.some((term) => new RegExp(term, 'i').test(text));
  });
}
