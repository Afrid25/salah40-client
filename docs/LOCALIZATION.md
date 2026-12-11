# Bangla and English

Implements [BR-40](BUSINESS-RULES.md#br-40).

## Flow

```mermaid
flowchart TD
  A["Open app"] --> B{"Signed in?"}
  B -- "Either way" --> D{"Choice saved on this device?"}
  D -- Yes --> E["Use it"]
  D -- No --> F["Use the default (OQ-34)"]
  E --> G["Show interface"]
  F --> G
  G --> H{"Switcher used?"}
  H -- Yes --> I["Change at once, keep entered data, save choice"]
  I --> G
```

## Rules

- The switcher shows the other language's name, is in the header of every screen including sign in, and names each language in its own script.
- Translated: labels, buttons, navigation, validation, errors, empty states, popups, notifications, status names.
- Not translated: names, reasons and other text people type.
- The API returns error codes, and the client shows the text, with a general message for unknown ones. Every entry in `src/lib/i18n.js` holds both languages side by side.
- The page declares its language (`bn` or `en`) for screen readers.
- Language and theme are the only things saved on a device. A signed-in person's language is also saved with their account.

## Text and formats

| Item | Rule |
|---|---|
| Encoding | UTF-8 Unicode; Bijoy/ANSI never used |
| Normalization | NFC before storing, searching or checking duplicates, so letters such as য় and ড় match however they were typed |
| Dates, times, numbers | Standard `bn-BD` and `en` formats; Bangla digits in Bangla |
| Time zone | The event's, `Asia/Dhaka` by default |

## Typography

| Language | Font | Fallback |
|---|---|---|
| Bangla | Noto Sans Bengali | Nirmala UI (Windows), system Bengali font, sans-serif |
| English | Inter | System sans-serif |

- Line height at least 1.6 for Bangla; enough vertical padding that signs above and below are never cut off.
- No letter-spacing on Bangla.
- Buttons and inputs grow with text and have no fixed height.
- Fonts are served by the app, as compressed subsets with a swap strategy. Only weights in use are loaded, and the service worker caches them. Subsets keep all Bengali joining forms.

## Checks

Test ক্ষুদ্র, প্রতিষ্ঠান, দায়িত্ব, শিক্ষার্থী, ফজর, মসজিদ and "congregational" in buttons, cards, inputs, tables and dialogs, at 320 px and at 200% zoom, on Android Chrome, Windows Chrome and Edge, and iPhone Safari.
