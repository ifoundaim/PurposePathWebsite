set -euo pipefail
test "$STACK" = vessel-first-light-1221
test "$(aws sts get-caller-identity --query Account --output text)" = 008731404769
test -s runtime/master.png
test -f Ember.attempt
export AWS_REGION=us-west-2 SAM_CLI_TELEMETRY=0
sam validate --lint -t template.yaml
node test.mjs
sam deploy --stack-name "$STACK" -t template.yaml --region us-west-2 --resolve-s3 --capabilities CAPABILITY_IAM --no-confirm-changeset --no-fail-on-empty-changeset --parameter-overrides PilotOpen=yes CloseAtMs=1803970800000 DeliverProfiles="${1:-no}"
echo "Expansion deployed"
