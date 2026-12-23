# VESSEL First Light

The static Pages demo sends one reviewed interview to the Oregon Lambda URL. Nova designs a new Sol from the interview, Stability AI Style Guide paints from the visual brief and private reference, and Nova reviews the result. Only accepted PNGs appear. The visitor can save a Sol locally. The email form is separate. No preset, external generator or image upload is used for the reveal.

## December 23 credit pilot

The single stack is `vessel-first-light-1221` in us-west-2. The approved lifetime limit is 25 public attempts. A DynamoDB transaction reserves an attempt before calling the models and prevents replay. Failures count. The SDK never retries a model call. The Lambda and browser both close generation on December 30, 2026 at 09:18:16 UTC. Returning to a saved Sol and joining the waitlist continue to work.

The five private test slots are spent. Do not rerun them. The final two interviews produced a winged musk ox for a hiker and a book-holding guardian for a writer. QA can miss individual details like the precise number of halo rings. The test images and the approved square master stay private and outside this repository.

The cap covers model attempts. It does not limit arbitrary network traffic or guarantee credit coverage for the entire account. Check Activate balance and coverage before any extension. To stop early, redeploy the same stack with PilotOpen=no and CloseAtMs=0. Clear the endpoint, cutoff and CSP allowlist entry in the same site release. Retain the existing counter. Do not recreate it.

## Operations

* Run `node pilot/vessel/test.mjs --site` from the repo root. Run `npm run test:e2e -- tests/vessel.spec.ts` with Playwright Chromium installed. The browser tests intercept generation requests.
* The SAM source directory is `pilot/vessel`. Use the original private CloudShell workspace. Only the runtime folder, with its two modules and private master.png, goes into Lambda. No browser keys are required. Never commit images, user answers, deployment packages or private invocation output.
* `test-counter.mjs` verifies real transactional behavior on isolated probe keys. `test-lambda.mjs` records the setup of the one completed private invocation. The public deployment uses template.yaml and runtime directly. Check the deployed environment and CORS after updates. Validate connectivity with OPTIONS and a deliberately empty JSON object. Neither calls a model.
* Keep the exact HTTPS /portrait URL in both the CSP and the demo constant. The server cutoff is authoritative. Use the same epoch milliseconds in the demo, and bump the iframe version to avoid cached HTML. Only a push to main deploys Pages.
