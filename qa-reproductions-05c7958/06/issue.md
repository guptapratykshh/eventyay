# Reloading a proposal restores a multiple-choice answer the speaker cleared

## Describe the issue

After clearing the last selected option in a multi-select, the screen shows no answer. Reload brings the original selection back.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Speaker in the Call for Proposals wizard, on a step with an optional multiple-choice question. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Use an optional multiple-choice question with at least eight options and Allow other turned off. Open a wizard step that already has an answer selected.
2. Clear every selection and wait at least half a second for autosave.
3. Reload the same step in the same tab and check the answer.

## Screenshot or screencast

Used the production proposal autosave script, the wizard form ID, and the native eight-option field generated for this question type. The fixture supplies the same initial answer on each page load.

![Browser capture for Reloading a proposal restores a multiple-choice answer the speaker cleared](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

A speaker may accidentally submit an answer they deliberately removed. A previously selected value on the server makes the loss visible.

## Acceptance criteria

- [ ] An intentionally empty multi-select stays empty on reload, just as a nonempty selection is restored.

## Implementation context

FormData omits a multi-select with no selected options. The autosave script records explicit empty values for radio buttons and checkboxes but does not record this empty selection. [formAutoSave.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/cfp/js/formAutoSave.js) · [mixins.py](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/common/forms/mixins.py) · [submission_base.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/cfp/templates/cfp/event/submission_base.html)

## Duplicate check

Earlier [PR #3652](https://github.com/fossasia/eventyay/pull/3652) changed proposal autosave. This case specifically needs a previously answered select with all options cleared. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20proposal%20autosave%20multi-select)
