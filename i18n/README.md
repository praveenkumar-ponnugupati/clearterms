# Interface languages

The page is written in English. Each other language has one file here, named by its code, mapping the
English text to the translation:

```json
{ "Review agreement": "Revisar acuerdo", "{n} months": "{n} meses" }
```

| Code | Language | Code | Language |
|---|---|---|---|
| `es` | Español | `hi` | हिन्दी (Hindi) |
| `pt` | Português (Brasil) | `bn` | বাংলা (Bengali) |
| `fr` | Français | `ta` | தமிழ் (Tamil) |
| `ht` | Kreyòl ayisyen | `te` | తెలుగు (Telugu) |
| `ru` | Русский | `mr` | मराठी (Marathi) |
| `zh-Hans` | 简体中文 | `gu` | ગુજરાતી (Gujarati) |
| `zh-Hant` | 繁體中文 | `kn` | ಕನ್ನಡ (Kannada) |
| `ur` | اردو (Urdu, right to left) | `ml`, `pa` | മലയാളം (Malayalam), ਪੰਜਾਬੀ (Punjabi) |

The page loads a file only when that language is chosen, or when the browser's language is one of these.
Urdu switches the page to right to left. Quotes from an agreement and the reader's own text keep their
own direction.

`es.json` is the master list: its keys are every English string the page translates.

## Changing or adding text

1. Add the English text as a key to **every** file here, with its translation.
2. Run `node tests/check-i18n.js <code>` for a language, or `npm test` for all of them.

The check makes sure each file has every key, keeps `{placeholders}`, keeps names such as ClearTerms
and Google as they are, uses no dashes as punctuation, and is written in the language's own script
(and in Traditional characters for `zh-Hant`).

Reviews and chat answers are written by the AI in the reader's language separately (see
`contract-analysis.js`). Local law notes are written by people; a note without a translation is shown
in English with a short "Not yet translated" line.
