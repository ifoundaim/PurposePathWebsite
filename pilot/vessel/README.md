# First Light • private evaluation

One final review leads directly to a Bedrock portrait. A closed pilot ends at the optional waitlist. The demo has no example portrait, local drawing, upload or external generator in the reveal flow. Pushing to the pilot branch does not deploy AWS or Pages.

## Status

The first AWS image used one of five private test slots. The design copied the feline identity from the master even though the visitor requested a rabbit. The previous reviewer accepted the wrong character. Keep that result rejected. This revision derives identity exclusively from the interview, guides rendering with the master at lower strength and compares the generated image to both the approved answers and the brief. The changed strength is experimental.

## Private run

1. Use the original private us-west-2 CloudShell pilot directory with the Fern attempt marker in place. Copy this directory's source there. Copy the approved square master to runtime/master.png in the private workspace only. Keep all reference files out of Git. Use Node 22 and install @aws-sdk/client-bedrock-runtime and @aws-sdk/client-dynamodb locally in runtime for evaluation. The deployed Lambda uses its Node runtime AWS SDK.
2. Run `node test.mjs` for simulated consent, quality rejection, expiration, replay and limit checks. Validate the SAM template in Oregon before any deployment.
3. Confirm the Activate grant still covers the services and has ample balance. Use `node test-portrait.mjs Tempo` to check a plan, then `node test-portrait.mjs Tempo --paint` for one attempt. Inspect the result before continuing. The other remaining fixtures are Tide, North and Ember. Keep the same attempt markers even after failures. Respect the account's two image requests per minute. Do not reuse Fern or request extra renders.
4. Inspect full-size and 254 px and 108 px circular crops. Require an individual silhouette matching the requested animal, expression, legible personal emblem, correct limbs, two wings, the double halo and star, and the canonical illustration finish. Log elapsed time and the actual number of successful calls separately from quality approvals.

## Release

The template is closed by default. Use a single stack and retain the counter for this pilot. Test real DynamoDB conditions with a separate isolated fixture before exposing the URL. Never reset or recreate the visitor counter. The user approved a maximum of 25 visitor attempts total. A duplicate request ID cannot claim another slot. A failed renderer or reviewer consumes a slot. The count limits model attempts, not arbitrary network traffic or AWS account billing. Origin checking is not authentication. Keep the pilot brief, verify credits before launch, monitor the grant and disable the URL if the balance cannot be confirmed.

Only after visual acceptance and real counter verification, use a short explicit epoch-millisecond cutoff and enable the URL. Set pilotURL and pilotDeadline in public/demos/vessel-first-light.html to the HTTPS /portrait output and matching cutoff. Append that exact endpoint to the CSP connect-src directive. Run `node pilot/vessel/test.mjs --site` and `npm run test:e2e -- tests/vessel.spec.ts` from the project root. Verify the reveal with two different approved test interviews, the timeout state, full-size view, saved return and waitlist. Use mock network responses for browser tests, keeping visitor capacity intact. Set PilotOpen to no to remove the endpoint and leave the counter in place. No reference image, email, visitor text or visitor portrait belongs in Git.
