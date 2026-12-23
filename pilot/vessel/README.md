# First Light on PurposePath

The generation cap is 1,000 lifetime attempts across the original pilot and this expansion, including rerolls and failed model calls. The last permitted instant is March 1, 2027 at 23:59:59.999 in America/Boise. The server checks the deadline again before painting. The waitlist remains available afterwards.

## Data and delivery

- The usage table enforces one transaction per request and the global ceiling. Progress only returns a numeric stage. No model credentials or browser storage of interviews.
- New clients request storage with `vessel-save-v2` after disclosure. For each accepted Sol, the private vault stores its PNG and the registry stores the approved answers, plan, object key and creation time. Old clients using `vessel-art-v1` cannot opt into storage retroactively.
- The separate Registry table has `member#` records for normalized waitlist contacts and `sol#` records for characters. Match `latestSol` on a member to `id` on a character. Each linked Sol also has `memberId`, `solName`, `linkedAt` and an email request flag. If the visitor rerolls, the chosen character is linked by an opaque receipt. Only the first successful claim can bind a particular Sol. Unlinked rerolls have no contact. The greeting nickname and work notes never enter these records.
- The profile is a UTF-8 JSON file named VESSEL.sol.json. Version vessel.sol/1 retains name and portrait, with optional story, hello and act. It excludes interview answers, contact information and the claim receipt. First Light reopens either version. No hardware importer has been validated.
- Profile mail requires explicit opt-in. The private scheduled worker reads only queued profiles. It requires SES production access, a verified sender with feedback forwarding and active sending. It uses a conditional lock before accepting a send. SES acceptance does not confirm inbox delivery. Investigate records in review or stale sending states before any manual resend. Respect removal requests and suppress bounces and complaints. Never use a profile request as consent for unrelated campaigns.
- Keep the storage private. Registry point-in-time recovery is enabled and the vault blocks public access. The live data resources have retain policies. Resolve privacy requests by linked IDs in the authenticated AWS account. Do not export the full registry or expose the bucket in public sites.

## Operations

The single SAM stack is vessel-first-light-1221 in us-west-2. Keep the original counter. Verify credit eligibility and balance before increasing the cap. It bounds model attempts, not all network traffic. Preserve the private runtime/master.png in CloudShell. Never commit references, generated portraits or registry data.

Run `node pilot/vessel/test.mjs --site` and the VESSEL browser tests. Keep the three allowed endpoint paths and deadline in sync. The private CloudShell regression tests use temporary probe records with the AWS SDK installed outside the runtime directory. test-counter.mjs checks the cap without writing to the public total. test-profile.mjs uses an existing private QA image and a reserved invalid address while the worker is disabled. It cleans up only its own records. All five previous image evaluation slots are spent. Never repeat them.

Deploy from the private pilot directory with the STACK variable set. `bash deploy.sh no` disables the mail schedule. Enable with `bash deploy.sh yes` only after authorized SES setup. The sender must have account suppression for bounces and complaints. Validate the live account, sender and queue before changing the delivery notice. The Pages release is separate and deploys from main. To pause model calls early set CloseAtMs to an elapsed nonzero value with PilotOpen=yes, keeping signup available.
