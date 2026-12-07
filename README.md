# Jagatjit website

The public website is a React 18 application built with Vite. Its source is in
`src/`, with static assets in `src/Assets/` and `public/`.

## Frontend

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_CONTENTFUL_SPACE_ID` and `VITE_CONTENTFUL_ACCESS_TOKEN` for the
   Contentful delivery API.
3. Install dependencies with `npm install`.
4. Run `npm run dev` for local development or `npm run build` for a production
   build.

The Laravel application and its authenticated content-management interface are
in `api/`. See `api/README.md` for Laravel setup.

## Investor financial archive

- `/investors/financial` opens Option 1: Investor Home with category icon cards and a category tab strip.
- `/investors/financial?category=annual%20report` opens a category directly.
- `/investors/financial?view=all` opens the complete document archive explicitly.
- Category tabs are generated from all Contentful `financialPage` entries, not
  a fixed list. MGT filings stored under Annual Report get separate MGT categories;
  the original CMS records are not modified. Uncategorised entries remain
  accessible under Other Documents and in All Documents.
- Each document date is displayed with a PDF-style icon; original file types and opening behaviour are unchanged.
- Quarterly documents use the April–March financial year. Archive document
  dates are displayed separately from reporting periods; unclear periods are
  retained rather than guessed. Failed or incomplete API loads show Retry,
  never sample financial data.
- Run `npm run test:financial` for pagination, date, grouping and category-navigation tests.

## Corporate Governance compliance index

- Corporate Governance Reports opens a Regulation 46 requirements index based on
  the client's supplied `Regulation 46 Requirements.xlsx`, not an editable embed.
  Share Holding Pattern and other category links keep their existing document views.
- All 33 source rows (including the Financial Information heading) are included.
  Internal JIL review remarks and unrelated Milkfood reference text are not published.
- `complianceRequirements.js` defines the requirements and conservative matching
  rules against CMS titles/descriptions and exact category labels. No source entries
  are changed. Check matches with the company before compliance sign-off.
- Click here opens an existing internal page or a scoped document view. Quarterly
  records retain the April–March Q1–Q4 layout; annual/policy records use year tables.
  No matching record shows Document pending. N/A is explicitly marked as supplied,
  not independently verified. All original governance reports are still accessible
  via View Corporate Governance Reports; unknown requirements show an error state.
- The public Excel download is a **blank capture template**, generated from these
  same requirements, not the original workbook with internal notes. Completed Excel
  edits do not automatically sync to Contentful or the website. Add/review published
  documents in Contentful and adjust matching rules when new naming conventions arise.
- Regenerate the template with `python3 scripts/build-compliance-template.py`.
