# Local law notes

Short, sourced notes about consumer law where the reader lives, shown with a review.
For example, a gym contract that renews by itself, read by someone in California, gets:

> If you live in California: the state's Automatic Renewal Law says that if you signed up online,
> the business must let you cancel online...

Notes are written and checked by people. The AI never writes them; it only finds which topics the
agreement has (renewal, cancel, costs, ...). Every note names its law, links its source and records
when a person last checked it. This keeps it information, not legal advice.

## How places fit together

One JSON file per place in `regions/`, named by its code:

| Level | Code | Example |
|---|---|---|
| Country | ISO 3166-1 | `US`, `IN`, `BR`, `MX` |
| State or province | ISO 3166-2 | `US-CA`, `IN-MH`, `BR-SP` |
| City | state code plus a short city code | `US-NY-NYC` |

Each file names its `parent`. A reader in New York City gets the city's notes, then New York
State's, then the US's. A place with no file uses the nearest one above it (`US-TX` gets `US`).
A more specific place can replace a note from above with `"replaces": "<rule id>"`.

A place can list `"cities"`: the city and area names a device location lookup may report for it
(`US-NY-NYC` lists New York City, Manhattan, Brooklyn and so on). The page detects the reader's
place from their device (with the browser's permission), and these names decide when a city
applies. States and countries need no list; they match by code.

## Add a place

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
| `law`, `source` | The law's name and an https link to the law or a reliable summary of it. |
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
