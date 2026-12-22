# DeoVR E2E Tests

A small Playwright + TypeScript project for the optional E2E automation task in the DeoVR Web QA assessment.

## Scenario — guest video discovery and playback

**Entry page:** https://deovr.com/  
**Priority:** High

Video discovery and playback are core user journeys. The selected test data is a featured DeoVR Originals documentary recognised with festival awards, making the availability of this content especially relevant to engagement and brand reputation.

### Test data

| Field | Value |
|---|---|
| Search query | Wonders of Evolution |
| Video title | Wonders of Evolution \| Galapagos VR Documentary 2024 |
| Channel | DeoVR Originals |
| Video URL | https://deovr.com/ds75yg |

### Preconditions

- Guest user (no authentication or saved session).
- The selected documentary remains available for free browser playback.
- Stable internet connection and a desktop Chromium browser with working WebGL.
- Node.js LTS, npm and Git installed.

### Test scenario

| Step | Action | Expected result |
|---|---|---|
| 1 | Open the homepage. | Homepage and search field are available; user is not signed in. |
| 2 | Enter the selected search query. | Search input contains the query. |
| 3 | Submit the search. | Search results are displayed. |
| 4 | Verify the matching video result. | Expected title, link and channel are present. |
| 5 | Open the matching video. | Correct URL, title and channel are displayed. |
| 6 | Start playback. | The player indicates playing state and displays the playback time. |
| 7 | Observe playback progress. | Elapsed time increases by at least two seconds. |
| 8 | Pause the video. | Player indicates paused state; elapsed time remains unchanged during a 2.5-second observation window. |

## Run locally

Clone the repository. The final submission targets the main branch.

```bash
git clone https://github.com/darynabakanova-sketch/deovr-e2e-tests.git
cd deovr-e2e-tests
npm ci
npx playwright install chromium
```

Run the assessment test in a visible browser (the default configuration uses headed desktop Chromium, one worker and no retries):

```bash
npx playwright test tests/video-playback.spec.ts --project=chromium --headed --trace on
```

Open the HTML report:

```bash
npx playwright show-report
```

For troubleshooting, open Playwright UI mode:

```bash
npx playwright test tests/video-playback.spec.ts --project=chromium --ui
```

Optional stability check (three sequential runs):

```bash
npx playwright test tests/video-playback.spec.ts --project=chromium --headed --repeat-each=3 --workers=1 --retries=0 --trace on
```

## Implementation notes

- The test runs against the public production UI; no account or credentials are required.
- Semantic locators identify the search field and the exact result; player controls use test IDs observed in the actual page.
- Explicit assertions check video identity, player state and elapsed playback time. Polling observes progress without a fixed startup delay.
- The pause observation window is intentional: it checks that time remains unchanged for a defined period.
- The elapsed time is a UI-level playback indicator; this is not a frame-rendering, audio-quality or video-performance test.
- The configuration now targets only the validated browser scope, headed desktop Chromium, with no automatic retries and failure screenshots/traces. The scaffold's demonstration tests were removed. The assessment test code was not changed during this cleanup.
- Cross-browser and headless execution of this scenario have not been validated.
- An earlier remote browser inspection encountered a WebGL-related player initialisation error (`createVertexArray`); the player worked in the candidate's local browser. A production content change, connection issue or unsuitable graphics environment may affect execution.

## Execution results

Local Windows 11 execution, 22 December 2026, Playwright Chromium (headed).

- Initial complete run: **1 passed** (runner reported 1.6 minutes).
- Stability check: **3 passed, 0 failed, 0 flaky, 0 skipped**, one worker, no retries.
- Final smoke run after configuration cleanup: **1 passed (23.3 s runner time)** using `npx playwright test` with the final configuration.

| Repetition | Result | Test duration |
|---|---|---:|
| 1 | Pass | 28.2 s |
| 2 | Pass | 14.9 s |
| 3 | Pass | 16.6 s |
| Mean | — | 19.9 s |

The HTML report showed a total runner time of 1.5 minutes for the three repetitions, including execution overhead. All seven named test steps passed on every repetition. These are the observed results from the local Playwright report, not a production performance benchmark or a guarantee of future stability. The results refer to the unchanged test implementation at commit `62cf7ff`; the final runner cleanup followed the stability check and was verified with the successful smoke run.

See [AI workflow](AI_WORKFLOW.md) for the development and review process.
