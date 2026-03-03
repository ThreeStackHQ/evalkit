/**
 * EvalKit CI SDK
 *
 * This module documents the pattern for integrating EvalKit into CI/CD pipelines,
 * including GitHub Actions.
 *
 * ## GitHub Actions Example
 *
 * ```yaml
 * name: EvalKit CI
 *
 * on:
 *   push:
 *     branches: [main, develop]
 *   pull_request:
 *     branches: [main]
 *
 * jobs:
 *   eval:
 *     name: Run AI Eval Suite
 *     runs-on: ubuntu-latest
 *     steps:
 *       - uses: actions/checkout@v4
 *
 *       - name: Get CI Token
 *         id: token
 *         run: |
 *           TOKEN=$(curl -s -X POST https://app.evalkit.dev/api/v1/ci/token \
 *             -H "x-api-key: ${{ secrets.EVALKIT_API_KEY }}" \
 *             | jq -r .token)
 *           echo "CI_TOKEN=$TOKEN" >> $GITHUB_ENV
 *
 *       - name: Run your AI feature
 *         id: ai_run
 *         run: |
 *           # Run your AI feature and collect outputs
 *           # This is just an example — replace with your actual logic
 *           OUTPUT=$(curl -s -X POST https://your-api.com/ai-endpoint \
 *             -H "Content-Type: application/json" \
 *             -d '{"input": "What is the capital of France?"}' \
 *             | jq -r .output)
 *           echo "AI_OUTPUT=$OUTPUT" >> $GITHUB_ENV
 *
 *       - name: Submit Eval Run
 *         id: submit
 *         run: |
 *           RUN_ID=$(curl -s -X POST https://app.evalkit.dev/api/ci/run \
 *             -H "Authorization: Bearer $CI_TOKEN" \
 *             -H "Content-Type: application/json" \
 *             -d '{
 *               "suiteId": "${{ vars.EVALKIT_SUITE_ID }}",
 *               "cases": [
 *                 {
 *                   "caseId": "${{ vars.EVALKIT_CASE_ID }}",
 *                   "actualOutput": "'"$AI_OUTPUT"'"
 *                 }
 *               ]
 *             }' | jq -r .runId)
 *           echo "EVAL_RUN_ID=$RUN_ID" >> $GITHUB_ENV
 *
 *       - name: Wait for Eval Results
 *         run: |
 *           RESULT=$(curl -s "https://app.evalkit.dev/api/ci/run/$EVAL_RUN_ID/wait?timeoutMs=60000" \
 *             -H "Authorization: Bearer $CI_TOKEN")
 *           echo "Eval result: $RESULT"
 *           PASSED=$(echo $RESULT | jq -r .passed)
 *           if [ "$PASSED" != "true" ]; then
 *             echo "❌ Eval failed!"
 *             echo $RESULT | jq .failedCases
 *             exit 1
 *           fi
 *           echo "✅ Eval passed!"
 * ```
 *
 * ## Programmatic Usage (Node.js / TypeScript)
 *
 * ```typescript
 * const EVALKIT_BASE = 'https://app.evalkit.dev'
 * const API_KEY = process.env.EVALKIT_API_KEY!
 *
 * // Step 1: Get CI token (valid for 1 hour)
 * const tokenRes = await fetch(`${EVALKIT_BASE}/api/v1/ci/token`, {
 *   method: 'POST',
 *   headers: { 'x-api-key': API_KEY },
 * })
 * const { token } = await tokenRes.json()
 *
 * // Step 2: Submit eval run
 * const runRes = await fetch(`${EVALKIT_BASE}/api/ci/run`, {
 *   method: 'POST',
 *   headers: {
 *     'Authorization': `Bearer ${token}`,
 *     'Content-Type': 'application/json',
 *   },
 *   body: JSON.stringify({
 *     suiteId: 'your-suite-uuid',
 *     cases: [
 *       { caseId: 'case-uuid-1', actualOutput: 'Paris' },
 *       { caseId: 'case-uuid-2', actualOutput: 'The Eiffel Tower was built in 1889.' },
 *     ],
 *   }),
 * })
 * const { runId } = await runRes.json()
 *
 * // Step 3: Poll for results
 * const waitRes = await fetch(
 *   `${EVALKIT_BASE}/api/ci/run/${runId}/wait?timeoutMs=60000`,
 *   { headers: { 'Authorization': `Bearer ${token}` } }
 * )
 * const result = await waitRes.json()
 * // result: { passed: boolean, passRate: number, failedCases: [...] }
 *
 * if (!result.passed) {
 *   console.error('Eval failed:', result.failedCases)
 *   process.exit(1)
 * }
 * ```
 */

export {}
