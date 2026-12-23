# Sharing the Simplified Chinese schedule filter also selects Traditional Chinese

## Describe the issue

The language menu has two distinct choices. Selecting only Simplified Chinese produces ?language=zh-hans. After reload both language checkboxes are checked and both workshops are visible.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Attendee at an event with separate Simplified Chinese and Traditional Chinese session languages. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Give one session the zh-hans content locale and another zh-hant.
2. Select Simplified Chinese only and inspect the generated URL.
3. Reload that URL, then open the language menu and compare the selected checkboxes.

## Screenshot or screencast

Built and mounted the production Vue schedule widget. Verified one selected checkbox before reload and two afterward. Both locales are present in the application settings.

![Browser capture for Sharing the Simplified Chinese schedule filter also selects Traditional Chinese](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

Attendees cannot share the choice between these two writing systems, although the UI explicitly offers it.

## Acceptance criteria

- [ ] A URL carrying an explicit script restores that script alone. A link with both locales continues to select both.

## Implementation context

The language matcher considers the primary subtag sufficient, so zh-hans and zh-hant match one another. Session filtering also uses the primary subtag. [filterUrl.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/webapp/schedule/src/filterUrl.js) · [App.vue](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/webapp/schedule/src/App.vue) · [settings.py](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/config/settings.py)

## Duplicate check

Related [#2527](https://github.com/fossasia/eventyay/issues/2527) introduced the language filter. [#6931](https://github.com/fossasia/eventyay/issues/6931) specifies preserving the exact selection. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20schedule%20filter%20zh-hans%20zh-hant)
