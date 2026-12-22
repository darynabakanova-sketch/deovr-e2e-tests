# AI-assisted development workflow

## Tools

- ChatGPT: scenario discussion, Playwright implementation, repository changes and explanation of testing decisions.
- Playwright Codegen and Chrome DevTools: manual investigation of the actual production UI.
- GitHub and VS Code: version control and local test execution.

## Task specification and key prompts

The assessment asks for an end-to-end user journey on DeoVR, a working automated test, run instructions and an account of the AI-assisted process.

The scenario was scoped collaboratively: a guest searches for a specific documentary, opens the correct result, starts playback, checks observable progress and pauses the video.

The agreed implementation brief was:

> Act as a Senior QA Automation Engineer. Create a maintainable E2E automated test using Playwright and TypeScript for the DeoVR web platform. Use stable locators, meaningful assertions, automatic waiting and clear test steps. Avoid hardcoded synchronization delays and unnecessary architectural complexity. Inspect the actual website before selecting locators and explain potential sources of instability.

I selected the specific video myself because it was highlighted in DeoVR's documentation as an award-winning original production: https://deovr.com/ds75yg.

## Iterations and verification

1. **Environment setup:** I installed the tools, created a personal repository, initialised Playwright and pushed the first commit. I successfully ran the scaffold's example tests.
2. **Manual scenario:** I confirmed that the selected video could be found, played and paused as a guest before automating it.
3. **First implementation:** ChatGPT inspected the live search results and created the discovery portion of the test on a separate feature branch. Its remote browser encountered a player initialisation error involving `createVertexArray`, so it could not verify playback controls there.
4. **Local investigation:** I ran Playwright Codegen and captured the actual `first-play-btn` and `play-pause-btn` test IDs. I used Chrome DevTools to check for HTML video elements; the query returned an empty array. I then inspected the available test IDs and confirmed that the custom player exposes elapsed playback time and a Pause tooltip.
5. **Revised strategy:** I provided these observations to ChatGPT. It updated the test to use the player controls and a time-display locator rather than assume a DOM HTML5 video element. It added polling for playback progression and a defined pause observation window.
6. **Execution:** I ran the full test locally and reported **1 passed (1.6m)**.
7. **Stability check:** I repeated the same test three times sequentially with one worker and retries disabled. The local HTML report confirmed 3 passed, 0 failed, 0 flaky and 0 skipped (28.2 s, 14.9 s and 16.6 s). I supplied the report screenshots for review.
8. **Final review:** ChatGPT reviewed the existing code and left the successful test implementation intact. The setup was simplified to the validated headed Chromium scope, and the demonstration tests were removed.
9. **Final smoke run:** I pulled the reviewed configuration and ran `npx playwright test` without additional flags. The terminal reported **1 passed (23.3s)**.

## What AI did well

- Translated the user journey into readable `test.step` blocks with meaningful assertions.
- Used the observed search result structure, expected title and link instead of selecting the first result.
- Explained the difference between clicking a control and verifying its effect.
- Helped adapt the test to the custom VR player and document how to run it.

## What required my input and correction

- I chose and manually validated business-relevant test data.
- I verified the actual local player controls when AI could not inspect them because of the remote graphics limitation.
- I supplied DOM evidence that contradicted the initial HTML5-video approach. This prompted the change to UI-level playback assertions.
- I executed the test locally to validate the generated implementation rather than assume AI-generated code works.

The code changes so far were made with ChatGPT assistance; the manual product checks, Codegen and DevTools investigation, test-data choice and local execution were mine. The three successful repeats provide limited evidence of repeatability in the tested environment; they do not prove universal stability, cross-browser compatibility or frame/audio quality.
