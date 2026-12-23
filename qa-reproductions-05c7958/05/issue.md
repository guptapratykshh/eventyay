# Bulk date creation generates a time slot past the organizer’s closing time

## Describe the issue

With 09:00 as the first start, 10:00 as the end, and 45-minute slots, the generator creates 09:00–09:45 and 09:45–10:30.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Organizer creating multiple dates for a ticketed event series. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Open Create multiple dates and the time slot generator.
2. Set Start of first slot to 09:00, End of time slots to 10:00, Length of slots to 45 minutes, and Break to 0.
3. Generate the slots and inspect the second row before saving.

## Screenshot or screencast

Clicked the product generator with its bundled Moment and date picker and the locked Django formset JavaScript. Read the resulting start and end field values. No events were saved.

![Browser capture for Bulk date creation generates a time slot past the organizer’s closing time](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

Applying the generated rows across a series can offer appointments after the advertised closing time.

## Acceptance criteria

- [ ] Every proposed interval ends by 10:00. If a full slot cannot fit, the generator omits it or explains why.

## Implementation context

The loop checks whether the next slot starts before the cutoff. It adds the slot length afterward. [subevent.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/pretixcontrol/js/ui/subevent.js) · [bulk.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/control/templates/pretixcontrol/subevents/bulk.html)

## Duplicate check

Related [#5272](https://github.com/fossasia/eventyay/issues/5272) covers a server timezone exception in bulk creation. These extra rows appear in the browser before submission. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20bulk%20slots%20end%20time)
