# Saving a required speaker biography in HTML source mode submits the previous text

## Describe the issue

The source editor shows “Updated biography”. Clicking Save directly from source mode sends “Original biography” in the form field.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Organizer editing a speaker profile in Talks with biography set to required. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Open an existing speaker biography that contains “Original biography”.
2. Choose Edit HTML source and replace its paragraph with “Updated biography”.
3. Leave source mode open and click Save. Inspect the biography in the submitted form data.

## Screenshot or screencast

Loaded the shipped editor bundle and the required-field validator. Captured FormData inside the form submit event after validation. No profile or database write was simulated.

![Browser capture for Saving a required speaker biography in HTML source mode submits the previous text](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

An organizer can lose a complete biography revision, with no empty-field error to call attention to the lost edit.

## Acceptance criteria

- [ ] Saving directly from source mode submits the visible edit. The same edit is preserved when switching back to the visual editor before saving.

## Implementation context

Source edits update the backing textarea. Required-field validation then copies the older visual editor document over that textarea. [toolbar.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/editor/src/toolbar.js) · [richTextRequired.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/common/js/richTextRequired.js) · [form.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/orga/templates/orga/speaker/form.html)

## Duplicate check

Related [#5825](https://github.com/fossasia/eventyay/issues/5825) concerns accepting an empty biography. Both biographies in this reproduction contain text. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20biography%20HTML%20source%20save)
