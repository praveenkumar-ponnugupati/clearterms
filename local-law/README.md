# Local law notes

Short, sourced notes about consumer law where the reader lives, shown with a review.
For example, a gym contract that renews by itself, read by someone in California, gets:

> If you live in California: the state's Automatic Renewal Law says that if you signed up online,
> the business must let you cancel online...

Notes are written and checked by people. The AI never writes them; it only finds which topics the
agreement has (renewal, cancel, costs, ...). Every note names its law, links its official source and
records when a person last checked it. This keeps it information, not legal advice.

ClearTerms covers the United States: federal law in `US.json`, then one file per state or city.

## Sources: official and first party only

Every note must link the law's own official publisher or a renowned free legal library. Law firm
blogs, news articles and other summaries are refused when the notes load and by `npm test`.
The allowed sites are listed in `sources.js`:

| Level | Allowed sources |
|---|---|
| Anywhere | law.cornell.edu (Legal Information Institute), openstates.org (Open States, for bills) |
| Federal | govinfo.gov (U.S. Government Publishing Office), ecfr.gov (electronic Code of Federal Regulations) |
| State | That state's own legislature site, e.g. leginfo.legislature.ca.gov, nysenate.gov |
| City | That city's official rules site, e.g. rules.cityofnewyork.us |

A note may cite its own place's sites or those of a place above it (a New York City note may cite
New York State or federal sources). Help links must be official `.gov` sites.

## Watching for changes

`watch.js` reports changes since each note's `checked` date, and GitHub Actions runs it on the 1st
of each month (`.github/workflows/law-watch.yml`), opening an issue when something changed:

- **eCFR API** (no key): amendments to a federal regulation, for rules with `"watch": { "ecfr": { "title": 16, "part": "425" } }`.
- **Open States API**: state bills updated since the check, for rules with
  `"watch": { "openstates": { "jurisdiction": "ca", "query": "automatic renewal" } }`. Needs a free key
  from https://open.pluralpolicy.com saved as the repository secret `OPENSTATES_API_KEY`; without it
  this part is skipped.

It never edits a note. A person reads the change at the official source, updates the note and its
`checked` date. Run it by hand with `node local-law/watch.js`.

## How places fit together

One JSON file per place in `regions/`, named by its code:

| Level | Code | Example |
|---|---|---|
| Country | ISO 3166-1 | `US` |
| State or province | ISO 3166-2 | `US-CA`, `US-TX`, `US-FL` |
| City | state code plus a short city code | `US-NY-NYC` |

Each file names its `parent`. A reader in New York City gets the city's notes, then New York
State's, then the US's. A place with no file uses the nearest one above it (`US-TX` gets `US`).
A more specific place can replace a note from above with `"replaces": "<rule id>"`.

A place can list `"cities"`: the city and area names a device location lookup may report for it
(`US-NY-NYC` lists New York City, Manhattan, Brooklyn and so on). The page detects the reader's
place from their device (with the browser's permission), and these names decide when a city
applies. States and countries need no list; they match by code.

## Add a place

1. Add the state's official legislature site to `sources.js`.
1. Copy a file in `regions/` (for example `US-CA.json`) to the new code, e.g. `US-MN.json`.
2. Fill in `code`, `name`, `parent`, `help` links and `rules`.
3. Add one line for it in `regions/index.js`.
4. Run `npm test`. The tests check every file and say exactly what is wrong.

## A rule

```json
{
  "id": "ca-automatic-renewal-law",
  "topics": ["renewal", "cancel"],
  "requiresTopics": ["renewal"],
  "textAny": ["auto[- ]?pay"],
  "status": "in_force",
  "note": { "en": "If you live in ...", "es": "Si vive en ..." },
  "law": "Name of the law or rule",
  "source": "https://...",
  "since": "2025-07-01",
  "checked": "2026-11-20"
}
```

| Field | Meaning |
|---|---|
| `topics` | Review topics the note sits next to: `must_do`, `costs`, `renewal`, `cancel`, `deadlines`, `data`, `rights`. |
| `requiresTopics` | The note shows only if the review found at least one of these. Defaults to `topics`. |
| `textAny` | Optional. The agreement text must also match one of these patterns (case does not matter). |
| `status` | `in_force` notes are shown. `pending` and `vacated` are kept for the record and never shown, so a struck down rule is never described as law. |
| `note` | The text, by language code. `en` is required; others fall back to English and say so (`noteLanguage`). |
| `law`, `source` | The law's name and section, and an https link to its text on an allowed official site (see above). |
| `watch` | Optional. What `watch.js` checks for changes: `openstates` and/or `ecfr`. |
| `since` | Optional. When it took effect. |
| `checked` | When a person last checked the note against the source. Tests fail once it is over a year old, so notes cannot quietly go stale. |

Writing notes: plain words, start with "If you live in ...", describe what the law says, never say
whether this agreement is legal or what the reader should do, and do not use dashes as punctuation.

## What the API returns

- `POST /api/analyze` with `"region": "US-CA"` adds `localLaw` to the review:
  `{ region: {code, name}, notes: [{ id, region, regionName, note, noteLanguage, law, source, since, checked, clauseIndexes }], help: [{ name, url, region }] }`.
  `clauseIndexes` says which findings each note belongs next to.
- `POST /api/local-law` with `{ region, topics, agreement, language }` gives the same without the AI, for the quick scan.
- `POST /api/regions/locate` with `{ country, subdivision, subdivisionName, city, locality }` (names from the page's location lookup, never coordinates) returns `{ code, country }`: the most specific place with notes, or `code: null` when the country has none yet.
- `GET /api/regions` lists the places, plus `suggested`: a starting guess from the visitor's network
  location on Vercel. The reader should always be able to change it.
