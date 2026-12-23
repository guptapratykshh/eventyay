# Admin user timestamps are labeled with today’s UTC offset for dates in a different season

## Describe the issue

Viewed in July, the column heading says GMT−4. A January timestamp of 12:00 UTC is displayed as 07:00 under that heading. The row tooltip correctly identifies GMT−5.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Platform admin reading Joined or Last login on the Users page in a browser set to America/New_York. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Use a browser set to America/New_York during daylight-saving time.
2. Open the admin users list with a user who joined January 15 at 12:00 UTC.
3. Compare the Joined column header with the row time and its tooltip.

## Screenshot or screencast

Ran the page’s original date-formatting script in Chromium with the clock fixed to July 15. It rendered January and July rows together. The screenshot and trace preserve the header, wall time, and tooltip offset.

![Browser capture for Admin user timestamps are labeled with today’s UTC offset for dates in a different season](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json)

## Who is affected and how badly?

Reading the displayed January time with the displayed column offset gives 11:00 UTC, one hour earlier than the stored timestamp. Mixed-season rows cannot share a numeric offset.

## Acceptance criteria

- [ ] Each row’s displayed time and zone label identify its actual instant for both winter and summer dates.

## Implementation context

The script computes the numeric offset once using the current date. It formats each row separately using that row’s timestamp. [localDateTime.js](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/static/cfp/js/localDateTime.js) · [index.html](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/control/templates/pretixcontrol/admin/users/index.html)

## Duplicate check

Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20admin%20users%20UTC%20offset%20daylight%20saving)
