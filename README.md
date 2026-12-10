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

- Details under Regulation 46 retains the Particulars | Weblink layout.
  Column D (JIL Remarks) guides linking, not company content: Details of
  Business links to `/aboutus/about`, and Board profiles to `/aboutus/ourteam/team`.
  These links do not imply that page content has been revised or approved.
- MOA/AOA links to all matching records already in the selected Regulation 46
  category. Other marked review items link to matching published CMS reports
  across categories (policies, results, annual reports, shareholding, etc.).
  Explicit title/description terms and selected category aliases are defined in
  `regulationDisclosures.js`; broad policy/governance folders are not substituted
  for specific disclosures. Unmatched review items are not presented as verified
  disclosures. Live content/accuracy still needs client review.
- Group links open a filtered document view using `disclosure` in the URL,
  keeping all matching revisions/years and a Back to Regulation 46 link.
  Original files open in a new tab; HTML keeps Print / Save as PDF.
- Every additional Regulation 46 CMS record remains visible. Missing files show
  File unavailable; undated records remain accessible. No internal remarks,
  spreadsheet-based N/A assertions or Excel download appear publicly.
- Corporate Governance, Shareholding, Option 1 cards, All Documents and other
  categories retain their existing views. No CMS source records are modified.

## Team-New (Option 1 preview)

- `/aboutus/ourteam/team-new` is an independent clone linked immediately below
  Our Team in both desktop and mobile Our Story navigation. The original route,
  component, hero styling, and Regulation 46 Board link are unchanged.
- Hero and Corporate Members section retain the existing page design. Only the
  management profile area uses the reference-inspired image-card grid: four
  columns on desktop, two on tablet, one on mobile. The grid uses a 5px gap
  on mobile (up to 575px) and 3px otherwise, without card box-shadows;
  unfilled columns stay transparent.
  Team-New-only footer rules prevent intermediate-tablet overflow (769–1023px).
  Cards use a square 1:1
  ratio with cover-cropped portraits and centered name/designation (5px name bottom margin),
  smaller theme-font (TradeGothicLT) names, the supplied reference blue-black gradient, and a limited upward caption
  transition/darker image on hover or keyboard focus (not full centering).
  The photo uses the inspected `scale(1.03)` with a 0.3s
  `cubic-bezier(0.3, 0.1, 0.3, 1)` transition, with no image translation.
  The bottom gradient crossfades to the inspected rgba(34, 45, 56, 0.5)
  hover overlay over 450ms, avoiding two dark overlays stacking.
  Reduced-motion preferences disable this image movement.
- Uses existing published `managementTeam` entries ordered by `fields.index`,
  with the same `name`, `designation`, and `memberImage` fields. No new Contentful
  content type or write access is needed. Reads all pages; errors offer retry.
  Missing/unavailable photos leave readable name/designation cards.
- No profile-detail links, experience accordions, or new CMS entries are added
  to these cards. Touch devices show the labels without needing hover; reduced
  motion preferences disable transitions.
- Reference live hover could not be inspected in this environment due to
  `ERR_CONNECTION_CLOSED`; styling follows supplied screenshots/hover description.
- Run `node --test src/Components/AboutUs/OurTeam/teamNewData.test.js` for the new
  data tests and `npm run test:financial` for existing investor regression tests.
  Live published content requires the existing `.env.local` Contentful settings;
  local browser verification uses mocked entries and is not a live CMS audit.

## Team-Local (unlisted, no Contentful)

- Direct route: `/aboutus/ourteam/team-local`. Intentionally absent from desktop
  and mobile navigation; unlisted is not access control or password protection.
- Independent local-data clone of the Team-New hero and profile grid. Original
  Team and CMS-backed Team-New components/records remain unchanged. Reuses their
  current fonts, responsive layout, mobile 5px gap, zoom and overlay styles.
  Team-New and Team-Local share a compact mobile hero (up to 767px), with a
  cover background, scaled heading, fixed-navbar clearance, and 24px card spacing;
  the original Team hero is unaffected.
- Six supplied, explicitly named photographs map to local profiles in
  `src/Components/AboutUs/OurTeam/teamLocalData.js`. Existing Ravi Manchanda and
  Devender Gulia designations are retained; four new names/designations are as
  supplied by the client. Images are optimized WebP files in
  `public/images/team-local/` with no generated imagery or image edits.
- This page makes no Contentful requests and needs no CMS environment variables.
  Corporate Members is also local: Ajeet Singh and Prince Garg details follow
  the supplied screenshot, with the existing corporate-section background and
  responsive layout. The CMS-backed version remains unchanged on Team-New.
- Test all team data with `node --test src/Components/AboutUs/OurTeam/*.test.js`.
