# Room availability has no column for the final morning of a multi-day event

## Describe the issue

A UTC event runs from Monday July 6 at 15:00 to Wednesday July 8 at 11:00. The availability editor renders Monday and Tuesday. Wednesday morning cannot be selected.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Organizer editing a room’s availability under Talks. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Set an event to July 6, 2026 at 15:00 through July 8 at 11:00 in UTC.
2. Open a room’s availability editor.
3. Try to mark the room available on July 8 from 09:00 to 10:00.

## Screenshot or screencast

Loaded the same Moment, FullCalendar, timezone plugin, and availability script as the room form. Used the datetime strings produced by the form serializer and read the rendered date headers.

![Browser capture for Room availability has no column for the final morning of a multi-day event](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

The organizer cannot enter valid availability during the final morning. The missing date occurs whenever truncating the elapsed days omits a calendar date.

## Acceptance criteria

- [ ] All three event dates appear, and Wednesday morning can be selected.

## Implementation context

The widget requests a duration based on whole elapsed days plus one. This event spans three calendar dates but only 44 hours. [forms.py](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/schedule/forms.py) · [availabilities.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/common/js/availabilities.js) · [availabilities.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/common/templates/common/availabilities.html)

## Duplicate check

Related [#8568](https://github.com/fossasia/eventyay/issues/8568) concerns the schedule exporter and server-rendered schedule. The availability editor computes its own duration in JavaScript. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20availability%20calendar%20last%20day)
