# Weekweft

Rank weekly UTC meeting slots across daylight-saving changes and export a finite calendar of reviewed occurrences.

![Weekweft running with sample data](preview.png)

## Start in a minute

Download the source ZIP from **Code → Download ZIP**, extract it and open `index.html` in a current desktop Chrome or Edge browser. Keep the files together. No account, build step, package install or server required. Refreshing clears your session.

## Plan a recurring handoff

1. Set the first date **in UTC**, the length of the series (1–26 weeks) and meeting duration. Start with the built-in March example or change it to your own date.
2. Choose up to eight IANA zones and their weekday work windows. Replace the entire city field when searching. Select **Compare 48 start times** after editing.
3. Inspect any half-hour start via the chart or dropdown. Review every orange cell before importing **Save calendar** into your calendar app. This never sends invitations.

### How it chooses

First maximize weeks where everyone fits. Break ties by minimizing the worst individual miss count, then total missed work windows, then earliest UTC time. Bars show the fraction of participant-weeks that fit. A slot can win even when no common window exists.

Start and end are converted independently using the host time-zone database. Crossing a local date or clock transition counts as a miss. Work windows must be same-day Monday through Friday. No holidays or free/busy access. The day marker refers to the local start. Each export creates new UIDs and separate fixed UTC events. Import only once to avoid duplicates. Recheck future schedules after time-zone rule changes.

## Verify or contribute

With Node.js 22 or 24, run `node --test test.cjs` and `node scan.cjs` in the extracted directory. The checks use built-in modules. To host a copy, serve this directory as static files over HTTPS. No server-side code or environment variables are needed.

See [Contributing](CONTRIBUTING.md), [security and privacy](SECURITY.md), [licenses](DEPENDENCIES.md) and the [change log](CHANGELOG.md).

Foldframe is the project label. Development included AI assistance. Released under the [MIT license](LICENSE).
