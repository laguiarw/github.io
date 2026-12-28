# Maintaining news

Edit **news-data.js** to update both the full News page and the homepage's upcoming talks and events plus its three most recent past talks and events. No build, framework, server API or dependency installation is needed; the local scripts also work when opening the HTML files directly.

Copy an existing object in `window.newsEntries` and change these fields:

```js
{
  "id": "2027-04-15-short-stable-slug",
  "date": "2027-04-15",
  "category": "Talks",
  "title": "Short descriptive title",
  "description": "One or two factual sentences in the first person.",
  "links": [{"label": "View the programme", "url": "https://example.org/programme"}]
}
```

- Use a unique, stable `id`; homepage titles link to this anchor in the archive.
- Use ISO dates (`YYYY-MM-DD`, `YYYY-MM`, or `YYYY`) at the precision documented by the source. Never invent a day. Optional `endDate` records the end of a multi-day event.
- Entries sort automatically by date, newest first, and are grouped by year. Month-only dates follow dated entries in that month; year-only dates follow dated entries in that year. Equal dates retain file order.
- Set `category` to exactly one of: `Talks`, `Organized Events`, `Grants`, `Publications`, `Research visits`, `Professional Appointments`, or `Media`. These labels drive the entry tags and the category filter. Each category uses a distinct pastel color, defined in `styles.css`. Year navigation uses the collapsible archive headings.
- Recent and Upcoming Events combines all forthcoming items (nearest first) with all past entries from the last six calendar months (newest first), across every category. The cutoff is inclusive and updates on each page load; end-of-month cutoffs use the last valid day of the target month. Multi-day events qualify by their end date, and month-only dates qualify when their month overlaps the window. Year-only dates remain in the archive because they cannot establish whether an entry falls within six months. The homepage preview shows all upcoming Talks and Organized Events, nearest first, followed by the three latest past entries in those two categories. Talks and organized events retain their forthcoming/in-progress status through their `endDate` (or `date` for one-day events), then automatically join past news on the next page load. Dates use the visitor's local calendar day. Write descriptions without a hard-coded “Forthcoming” label: it is generated automatically.
- Recent and Upcoming Events always stays above the category filters. Filters apply only to the archive, which excludes entries already displayed in that overview. All archive years are collapsed by default, including the current year. Each year heading counts the entries inside that group. Category filters open all matching archive years, without an additional results heading; result counts refer only to archive entries. Reset collapses all years again. Direct links to an entry open its year so the target is visible. There is no separate Highlights section or featured status.
- Month/year-only dates retain their display precision. For scheduling, future periods begin on their first day; events with month/year-only end dates stay upcoming through the end of that period. Use exact dates for events whenever the source provides them.
- For `Talks`, use “Seminar talk at…”, “Workshop presentation at…”, or “Conference presentation at…” according to the event type. Use “Presentation at…” for other academic events and “Talk at…” for occasions such as graduation ceremonies. For seminars, put the institution first and follow it with an em dash and the seminar name where applicable, for example “Seminar talk at CEMFI — Firms, Innovation, Regulation, Markets, and Strategy (FIRMS) Seminar”. Spell out seminar names and put their acronyms in parentheses. Preserve full documented event names and institutional acronyms where available. Omit `description` for talks: only the title and relevant links are displayed, including in the homepage preview. Other categories retain their descriptions.
- Set `"online": true` when a source explicitly records an online talk or event. An “Online” label appears immediately next to its category tag on the News page. Omit the field otherwise; do not infer the format from the institution or date. The PEC (May 2026), Wenlan (April 2024), and ITAM (December 2023) seminars are marked online based on the DM² archive.
- `links` can be empty. Use full external URLs or valid local paths. Text fields are plain text, not HTML.
- All news entry links, including media articles, research papers, and homepage preview links, automatically open in a new tab with `noopener noreferrer`.
- Use `logo: {src: "assets/institution-logo.svg", alt: "Institution name"}` to place a local logo at the top right of a news entry. Optional `tone: "dark"` adds a dark backing for white artwork. Logos keep their proportions and use a smaller top-right area on mobile; they are omitted from the compact homepage preview. The initial mapping follows the DM² archive's institutions, funders, journals and media outlets. The two forthcoming UZH workshops use the media-bias workshop or UZH logo. A valid CESifo JPG was copied from the authorized local DM² assets; the file named `cesifo-logo-source.pdf` contains HTML rather than a PDF and is not used.
- Optionally add `image: {src: "assets/photo.jpeg", alt: "Meaningful description", caption: "Optional caption"}`. Save the image locally. Images appear only in the full archive; reserve them for significant occasions.
- After editing, reload `index.html` and `news.html`. Use a hard refresh if your browser shows cached content; adding an entry requires editing only `news-data.js`.

The initial selection was adapted from the local DM² Lab `github.io/news.html` archive in December 2026. Other members' activities and recruitment were excluded; shared presentation entries retain only Luis's contribution. The workshop photograph and the logos are stored locally. Event links point to the original DM² event pages, without fetching their content at runtime. Dates and publication titles preserve the archive's information.

The shared renderer is `news.js`; styling is scoped to news classes in `styles.css`. Existing navigation remains static HTML, so any future menu change should be made in every page with a header. With JavaScript disabled, navigation and existing pages still work; news areas provide a fallback link.

The December 2026 media migration is documented in [MEDIA-SOURCES.md](MEDIA-SOURCES.md), including date evidence, partial-date decisions, and four source links awaiting verification. Check existing article URLs before adding coverage: one appearance can link to multiple related papers without becoming multiple news entries.

Every Media entry has a local outlet logo. Reuse an existing outlet asset when adding further mentions; the logo source list is in [MEDIA-SOURCES.md](MEDIA-SOURCES.md#outlet-logos). White artwork uses `tone: "dark"` for contrast.

Publication entries display journal covers beside the text in a 72 × 96 px area, matching the larger portrait treatment on the DM² News page. On narrow screens the area is 64 × 88 px. The text reserves space for the cover; other categories keep their standard logo sizing.

For Media descriptions of coauthored papers, use “our research” or “our paper” instead of “my research” or “my paper”. Mention each linked paper by title in the description. Use “our paper” for coauthored work and “my paper” for solo work; omit “joint with…” credits. Use “[Outlet] covers our paper…” for coverage and “A non-technical exposition of our paper…” (or “my paper” for solo work) for explanatory articles.

For Media items, set `language` to its English name, including `"language": "English"` for English-language coverage. An “In English”, “In German”, or similar label appears beside the Media tag using the same style as “Online” for talks. Keep descriptions and link labels free of repeated language notes; retain format notes such as “(PDF)”. Omit `language` if the language has not been established.

For a jointly hosted event, keep the primary `logo` and add `additionalLogos: [{src: "assets/second-logo.png", alt: "Second institution"}]`. The logos appear together at the top right of that entry, including when it moves into the archive. The Mannheim workshop uses the University of Mannheim and MaCCI logos.

Use `size: "wide"` inside a logo object for long wordmarks whose lettering becomes too small in the standard box. This allows extra width in both the overview and archive, including on mobile. The `news-logo-*` image copies remove excess whitespace from selected logos while preserving the original assets. Use `size: "enlarged"` for the larger SRF Kultur, RSM, Ministry of Culture, Télécom Paris and Oec. Magazine treatments, whose dimensions are set individually in CSS. The Atlantic SVG includes explicit dimensions and a viewBox so its monogram scales correctly.

The Archive heading remains above its category filters and year groups, including while a filter is active. Filtering replaces only the year groups; the heading, controls, and Recent and Upcoming Events remain in place.

Run the dependency-free interaction checks with `node --test tests/news.test.cjs`. They cover category filtering, empty results, reset, grouping, event end dates, deep links, and the homepage preview. They do not replace browser layout testing.

For a future common source, both websites could consume a shared JSON export with stable IDs, dates, people, links and separate personal/lab descriptions. Copy or synchronize that export into each repository before publishing. Keeping a local copy avoids coupling either live website to the other's availability. No changes were made to the DM² website.

For Publications descriptions, use “Our paper ‘[title]’…” for coauthored work and “My paper ‘[title]’…” for solo work, matching the Media authorship wording. Omit coauthor credits from these news descriptions.

Place sentence-ending periods inside the closing quotation mark when citing paper titles, for example “Platforms, Power, and Promotion: Evidence from Spotify Playlists.”
