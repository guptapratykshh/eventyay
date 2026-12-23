# An older session email preview can overwrite the newest preview

## Describe the issue

The body says “Room B”. Its preview correctly shows “Room B” and then changes to “Room A” when a previous request finishes.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Organizer in Talks → Message center → Compose a session email. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Enter “Room A” and open Preview. Keep that preview request pending.
2. Switch to Edit, change the body to “Room B”, and open Preview again.
3. Let the second request finish first, then let the first response arrive.

## Screenshot or screencast

Ran the production preview controller. The local browser harness returned the submitted HTML for each request and held the first response until the second was on screen.

![Browser capture for An older session email preview can overwrite the newest preview](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

An organizer checking a room change can see obsolete information immediately before sending. The tested failure affects the preview. No email was sent.

## Acceptance criteria

- [ ] The visible preview stays on the newest revision when two responses complete in reverse order.

## Implementation context

The request counter is checked after loadPreview has already replaced the preview contents. [mail-editor-tabs.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/orga/js/mail-editor-tabs.js) · [_mail_editor.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/orga/templates/orga/mails/_mail_editor.html)

## Duplicate check

Related [#5239](https://github.com/fossasia/eventyay/issues/5239) discusses composer preview failures with missing recipients. This case only depends on the order of two successful responses. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20mail%20preview%20stale%20response)
