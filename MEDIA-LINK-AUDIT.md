# Research media link audit

Checked 28 December 2026. Scope: the media links in `research.html` (66 rendered links, 65 unique destinations; RTVE appears under two papers).

Article-title hover text is present on 65 of the 66 rendered links. Titles contain no added classification notes. Existing visible labels and URLs were preserved.

Added NBER Reporter’s “The Economics of Digitization” under the JPE paper at the user's request. The indexed NBER article confirms the title, Shane Greenstein's authorship, and its discussion of Aguiar and Waldfogel's welfare results. This is institutional research coverage. The link uses the article URL without tracking or pagination parameters.

## Unresolved destinations

| Outlet | Article or identifier | Current result | Action |
| --- | --- | --- | --- |
| FOCUS Online | Forscher: Schließung von kino.to hat nichts gebracht | Direct publisher request returns HTTP 404, although indexed publisher text remains available. | Preserved the original URL; no verified live replacement found. |
| FiveThirtyEight | Maybe Spotify Isn’t Killing the Music Industry After All | Redirects to the general ABC News politics page rather than the article. | Preserved the original URL; no verified live replacement found. |
| IPdigIT, English | The hidden treasure of piracy? | HTTP 404. Publisher search and its posts API did not recover the article. | Preserved the original URL; no verified live replacement found. |
| IPdigIT, French | L’or caché des pirates ? | HTTP 404. Publisher search did not recover the article. | Preserved the original URL; no verified live replacement found. |
| BR | Facebook kann die Hälfte der Internet-Aktivität beobachten | HTTP 410; the page identifies the BR news homepage rather than the article. The exact article title is corroborated by the OECD.AI record. | Preserved the original URL; no verified live replacement found. |
| Wall Street Journal | BL-TEB-5357, under Digital Music Consumption | HTTP 401. Neither article title nor article identity could be established from the available sources. | Preserved the original URL and left its title attribute absent rather than inventing a title. |

The Internet Archive availability API returned exact-URL captures for the first five articles. Attempts to open those captures returned HTTP 429. Because the archived article contents and current accessibility could not be verified, no archive URLs were inserted into the website.

## Other checks

- Every unique media destination was requested directly. Accessible publisher pages were checked using their article headings and metadata; publisher-indexed text was used where available to corroborate pages blocked to automated requests.
- Authentication responses, bot challenges, and consent pages were distinguished from confirmed missing pages. These restrictions prevent a guarantee that every reader can access every article.
- NZZ's Bitcoin-looking URL is correct: its live HTTP 200 response has the heading and canonical URL for “Schliessung von kino.to wirkungslos.” It was retained.
- The WSJ streaming article BL-REB-34323 is corroborated by the original dated WSJ URL linked from Joel Waldfogel's Digitopoly response. That dated URL redirects to the existing BL-REB-34323 destination. The hover title uses the original article's descriptive permalink; direct WSJ access requires authentication.
- The commented-out Economist link is not rendered and was left untouched.
- No article destinations were fabricated, no links were silently removed, and no unrelated landing pages were substituted.

## Sources for follow-up

- [Digitopoly response linking the original WSJ streaming article](https://digitopoly.org/2015/10/31/getting-our-name-on-a-billboard/)
- [OECD.AI record identifying the BR article](https://oecd.ai/en/incidents/2022-07-20-3d57)
- [Indexed FOCUS article](https://www.focus.de/digital/internet/alternativ-anbieter-fuellten-die-luecke-forscher-schliessung-von-kino-to-hat-nichts-gebracht_id_4689703.html)
