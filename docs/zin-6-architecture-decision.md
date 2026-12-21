# Zin 6.0 platform decision — 12 December 2026

**Status:** Owner approved PWA-first for the initial Zin 6.0 implementation tranche. This is an architecture decision and does not itself change runtime behaviour.

## Decision

Continue the existing GitHub Pages/installable PWA, JavaScript learning engine, and Supabase backend while delivering the first mobile-first Zin 6.0 interface and focused performance improvements. Preserve the Mac web route and standalone Flashcards fallback. Reconsider a bounded SwiftUI pilot only when measured iPhone limitations or a specific valuable native capability justify its new client, authentication, offline, sync, testing, and distribution cost.

The owner approved this recommendation in the project conversation on 12 December 2026 after the three-option architecture review. This does not approve a full rewrite or a new native client.

## Evidence and trade-offs

- Production baseline: V5.1.210 at `2218389b5f06268c236323f7789305b16079aba4`. The existing local V5.1.194 checkout contains unrelated uncommitted work; do not use it as the Zin 6.0 implementation base.
- The current Flashcards overview pages through all cards and review history, and the report fetches them again. At approximately 5,159 cards and 14,485 reviews, each view implies about 21 paged requests. This is a source-and-metadata estimate, not a measured iPhone load time.
- The guarded rating path performs a snapshot read, card update, and review-history write with recovery protection. No genuine review was submitted during the architecture assessment.
- The V5.1.210 release record reports 713 passing tests. No fresh current-main suite or real-device timing was run for this decision.
- A SwiftUI interface can potentially reuse pure JavaScript logic through a bridge, but introduces platform adaptation and a second client for auth/storage/sync. A Swift port additionally requires behavioural parity across scheduling, evidence, assessment, and mature histories. Neither option removes the current data-fetch bottleneck by itself.
- The PWA can deliver the approved visual hierarchy and navigation with the existing engine, tests, origin, update route, and Mac access. It may still have platform-specific constraints, which should be measured before revisiting native delivery.

## Delivery boundary and next evidence

1. Create a clean isolated implementation baseline from the current main commit; preserve the dirty checkout and learner history.
2. In DAB-250 and DAB-253, measure cold/warm overview, report, navigation, rating submission and sync using representative synthetic histories. Record request count, bytes, p50/p95 and failure behaviour on desktop and iPhone Safari/installed PWA. No genuine rating or production data write for timing.
3. Build scoped UI changes against the existing engine. Preserve daily completion, proof priority and eligibility, Flashcard SRS, provenance, sync and recovery. Use focused and full regression suites and targeted real-device checks before proposing a release.
4. Obtain separate owner approval for material learning algorithm, assessment policy, persistence or provider/spend changes and before publishing the major overhaul.

**Runtime, schema, auth, learner data, service and cost impact of this decision record:** none. No merge or deployment is implied.
