# Eventyay reproduction pack

Ten issue drafts for upstream `dev` at `05c79581648bcda2288bce914c801e50027ae7d3`, checked December 23, 2026. Each numbered folder holds one report, a screenshot, an MP4 recording and the actual values checked by the reproduction. Report 01 includes the XML produced by Django. [Browse the evidence gallery](index.html).

| ID | Report | Evidence |
|---|---|---|
| 01 | [Public XML drops slides and links](01/issue.md) | [XML](01/schedule.xml) · [Video](01/recording.mp4) |
| 02 | [Saving a speaker biography discards HTML source edits](02/issue.md) | [Screenshot](02/screenshot.png) · [Video](02/recording.mp4) |
| 03 | [An older response overwrites the latest email preview](03/issue.md) | [Screenshot](03/screenshot.png) · [Video](03/recording.mp4) |
| 04 | [Room availability omits the last event date](04/issue.md) | [Screenshot](04/screenshot.png) · [Video](04/recording.mp4) |
| 05 | [Bulk time slots run past closing time](05/issue.md) | [Screenshot](05/screenshot.png) · [Video](05/recording.mp4) |
| 06 | [A cleared answer returns after reloading a proposal](06/issue.md) | [Screenshot](06/screenshot.png) · [Video](06/recording.mp4) |
| 07 | [A link for Room 101 also selects Main Hall](07/issue.md) | [Screenshot](07/screenshot.png) · [Video](07/recording.mp4) |
| 08 | [A Simplified Chinese schedule link also selects Traditional Chinese](08/issue.md) | [Screenshot](08/screenshot.png) · [Video](08/recording.mp4) |
| 09 | [Sessions overlap in the repeated clock hour](09/issue.md) | [Screenshot](09/screenshot.png) · [Video](09/recording.mp4) |
| 10 | [The admin users list gives a winter timestamp a summer offset](10/issue.md) | [Screenshot](10/screenshot.png) · [Video](10/recording.mp4) |

## Evidence and issue history

The issue form asks for one real scenario, where it occurred, steps, impact, media or logs, and acceptance criteria. Existing reports demonstrate how to show the user action immediately before a failure and how to document a browser-specific condition. The drafts follow that structure. [Issue form](https://github.com/fossasia/eventyay/blob/dev/.github/ISSUE_TEMPLATE/bug_or_improvement.yml) · [Example of a lost edit](https://github.com/fossasia/eventyay/issues/8304) · [Example of a browser reproduction](https://github.com/fossasia/eventyay/issues/8305)

The duplicate check covered all 2,287 issue titles and descriptions and 6,363 PR titles returned by the public repository, including closed records. The review also checked the current open PR list. Related work and search links appear in individual reports. No exact previously filed issue was identified. This search cannot establish the contents of private reports or work in progress.

The browser evidence uses Chromium 153.0.8010.12 on macOS, synthetic records and local requests. Cases 07–09 mount the built public schedule widget directly. Case 01 renders the actual Django XML template and uses the public-resource helpers as a control. The other six cases load the product's frontend scripts with minimal form or table markup. The feedback panel above each fixture identifies the inputs and observations. No authenticated full-stack session, database write or mail delivery was tested. All ten browser assertions passed with zero uncaught page errors.

## Repeat the checks

Place this folder at the root of the matching Eventyay checkout. The runner needs Node, Python 3.12, FFmpeg, Chromium and Playwright. Install the Django dependencies into a disposable environment. These commands assume the shell starts in the repository root.

```sh
qa_env="$(mktemp -d)"
uv venv --python 3.12 "$qa_env/venv"
uv pip install --python "$qa_env/venv/bin/python" django==6.0.11 django-i18nfield==1.12.0 django-formset-js-improved==0.5.0.5
"$qa_env/venv/bin/python" qa-reproductions-05c7958/render_xml.py
export FORMSET_JS="$qa_env/venv/lib/python3.12/site-packages/djangoformsetjs/static/js/jquery.formset.js"
npm install --prefix "$qa_env/browser" playwright
export PLAYWRIGHT_PACKAGE="$qa_env/browser/node_modules/playwright"
"$qa_env/browser/node_modules/.bin/playwright" install chromium
(cd app/eventyay/webapp/schedule && npm ci && npm run build)
node qa-reproductions-05c7958/reproduce.cjs
```

An existing Chromium binary can be selected with `CHROMIUM_PATH`. A separately built schedule bundle can be selected with `SCHEDULE_DIST`. To repeat only cases 07 and 09, append `7 9` to the Node command. The runner writes results into their numbered folders and exits unsuccessfully if a behavior no longer reproduces.
