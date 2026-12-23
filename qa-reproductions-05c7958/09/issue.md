# Two sessions an hour apart overlap on the public schedule when the clocks go back

## Describe the issue

On November 1, 2026, two same-room sessions start at 01:00 local time, one at UTC−04:00 and one at UTC−05:00. The public schedule puts their cards in the same grid cell.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Attendee using grid view in America/New_York. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Create two 30-minute slots in the same room, starting at 05:00 UTC and 06:00 UTC on November 1, 2026.
2. Publish the schedule and open its grid in America/New_York.
3. Compare the two cards and their positions. They should appear one hour apart on the timeline.

## Screenshot or screencast

Built and mounted the production Vue grid with both sessions and their explicit UTC offsets. Chromium reported identical grid rows, columns, and pixel positions for both cards.

![Browser capture for Two sessions an hour apart overlap on the public schedule when the clocks go back](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

One session card covers the other. An attendee consulting the grid can miss a session even though the slots do not overlap in real time.

## Acceptance criteria

- [ ] Distinct instants in the repeated hour have distinct rows. Both same-room sessions are visible and independently selectable.

## Implementation context

Grid line names contain month, day, hour and minute. The repeated local time produces the same key twice and the grid reuses that row. [GridSchedule.vue](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/webapp/schedule/src/components/GridSchedule.vue) · [schedulePrint.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/webapp/schedule/src/schedulePrint.js)

## Duplicate check

Related [#8386](https://github.com/fossasia/eventyay/issues/8386) concerns elapsed duration in organizer exports. This reproduction uses the interactive public grid. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20schedule%20grid%20repeated%20hour)
