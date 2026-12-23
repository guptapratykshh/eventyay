# Public schedule XML drops a session’s slide deck and resource link

## Describe the issue

A published workshop has a public PDF and a resource URL. The XML still contains the workshop and its title, but its links and attachments elements are both empty.

## How did you find this?

An AI tool suggested it. Independently exercised on a local checkout using synthetic data.

## Where did it happen?

Attendee downloading the public schedule in frab XML format. Tested on dev at `05c7958164`.

## Steps to reproduce

1. Add a web link and a PDF to a session and make both resources public.
2. Publish the schedule and open its XML download.
3. Find the workshop by title and inspect its links and attachments.

## Screenshot or screencast

Rendered the checked-in XML template with Django 6.0.11, the real template filters, and fixture objects. Inspected the resulting XML in Chromium. The recording shows the exported file, not the organizer upload flow.

![Browser capture for Public schedule XML drops a session’s slide deck and resource link](screenshot.png)

[Play the recording](recording.mp4) · [Observed values](observed.json) · [Rendered schedule XML](schedule.xml)

## Who is affected and how badly?

Consumers that import the XML cannot offer attendees the slides or workshop notes. The resource helpers used by the JSON exporter returned one of each for the same fixture.

## Acceptance criteria

- [ ] The workshop contains the public link and attachment with their correct URLs. A session with no resources still exports cleanly.

## Implementation context

The template loops over `submission.resources.all`; the exporter provides the session as `talk.submission`. [schedule.xml](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/agenda/templates/agenda/schedule.xml) · [exporters.py](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/schedule/exporters.py) · [export_resources.py](https://github.com/fossasia/eventyay/blob/05c79581648bcda2288bce914c801e50027ae7d3/app/eventyay/agenda/export_resources.py)

## Duplicate check

Related report [#5926](https://github.com/fossasia/eventyay/issues/5926) covers an organizer export exception. The public export here succeeds and omits the files. Checked open and closed issue titles and descriptions and PR titles on December 23, 2026. [Repeat the search](https://github.com/fossasia/eventyay/issues?q=is%3Aissue%20schedule%20XML%20attachments)
