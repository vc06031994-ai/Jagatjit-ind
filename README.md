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

## Regulation 46 disclosure table

- Details under Regulation 46 opens a Particulars | Weblink table, using the
  spreadsheet as a layout reference only. Every row is an actual published
  Contentful record assigned to that selected category; titles and URLs come
  from the CMS, not copied spreadsheet requirements or inferred keyword matches.
- Click here opens the original linked file in a new tab. HTML-only records
  retain the secure preview with Print / Save as PDF. Missing files show
  File unavailable. Records without dates remain accessible.
- No spreadsheet-based N/A statuses, static checklist, or Excel download is
  displayed. Updating Contentful records updates this table on the next load.
- Corporate Governance Reports and Share Holding Pattern open their original
  report views directly, including Q1–Q4 grouping where reporting periods exist.
- Option 1 cards, All Documents, document date/PDF icons, and other categories
  remain available. No Contentful source records are modified.
