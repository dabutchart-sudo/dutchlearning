# PRs #302 and #303: phone validation

Validation date: 17 December 2026. Production remains V5.1.210, main
`2218389b5f06268c236323f7789305b16079aba4`. These are draft candidates;
this record does not authorise release.

## Completed checks

- Full candidate suite: 738 passed, zero failures. Focused checks: 30 passed.
- Desktop Chromium and WebKit with touch phone viewports: Home and Tests at
  320, 375, 390 and 430px; no horizontal overflow; navigation, disclosure and
  report controls meet 44px minimum targets; navigation text contrast passes.
- Both engines: mastery pass/fail, retention, saved-test resume, next-day
  resume, pending-question identity, exhausted allowance and daily completion.
- Both engines: synthetic three-card batch, failed-save rollback of scheduling
  and history, successful retry without duplicate history, and completion/report.
- Both engines: candidate cache installation, scoped old-cache retirement,
  exact saved-proof resume and local answer save when the test origin is unavailable.
  A test-only loopback classifier enabled worker installation. WebKit used an
  unavailable origin rather than its unreliable offline-toggle navigation.
- Visible Chrome checks: lesson to vocabulary to practice; saved written test;
  typed answer and reachable Check Answer at a constrained 390×400 viewport.
  This simulates reduced space, not an actual iPhone keyboard.

All fixtures and backend responses were synthetic and isolated. Production
connections were blocked. No genuine learner history, Supabase account, schema,
authentication configuration, provider function or paid service was changed.

## Focused fixes

The Tests hub now offers Continue for answered saved proofs through the existing
resume route. Navigation clears stale Settings selection when entering Cards.
Navigation label contrast and disclosure/report touch targets were improved.
Invalidated in-flight card data is refreshed before returning it. Late Cards or
report responses no longer replace a destination the learner has already left.
Regression coverage protects resume, navigation and data-loading behaviour.

Runtime scope: `src/ui/app.js`, `shell.js`, `zin6-overview.js`,
`zin6-overview.css`, `flashcard-data.js`, `flashcards-preview.js`, `reporting.js`
and `reporting.css`. Learning rules, proof standards, daily allowance and the
active Flashcard question format remain unchanged. No new dependencies.

## Performance evidence and limits

With 5,159 synthetic cards and 14,485 review rows and controlled local delay,
five final samples gave Cards medians of 895ms Chromium / 842ms WebKit and
report medians of 109ms / 123ms. These are desktop phone-viewport measurements,
not real-device latency or physical-phone p95 evidence.

The shared loader uses 21 paged reads and reuses its snapshot for reporting.
Whole-page traffic also includes existing auxiliary panels and reconciliation;
sampled totals reached 112–113 reads. Do not describe the whole page as 21 reads.
Further auxiliary-loading work is outside these focused validation fixes.

## Owner phone acceptance

On 17 December the owner reported “Pass” for the requested physical-phone
preview checks: navigation, typing in a saved test and the three-card practice
batch. This is owner-reported acceptance of those flows, not independent
verification of every browser, accessibility setting or installed-PWA state.

## Outstanding release gates

- Physical iPhone Safari and Chrome: navigation, long content, safe areas,
  actual keyboard open/dismiss/reopen, typing and pinned Check Answer.
- Dynamic Type and VoiceOver, including selected navigation and disclosures.
- Installed iPhone PWA launch, update and offline resume.
- Genuine signed-in cross-device freshness and authorised staging-backend
  save/recovery checks; a synthetic backend does not prove these.

A private LAN preview provides isolated sample flows without account sign-in.
It is Development software, not the production study origin. Physical-device
acceptance of the requested preview flows is recorded above; the broader checks
listed here remain unverified. Neither PR is declared fully release-validated.

## Release and rollback

No merge or production deployment occurred. Keep both PRs draft until remaining
checks and owner release approval. #303 is stacked on #302. Before release,
verify CI on the final documentation-inclusive heads. Rollback while unmerged
is to close or revert the drafts; no data migration is needed. Existing recovery
backups, storage readers and standalone Flashcards fallback remain available.
