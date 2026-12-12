# DAB-253 — Cards overview and report loading candidate

**Status:** Isolated V5.1.211 candidate, not released. Base is production V5.1.210 at `2218389b5f06268c236323f7789305b16079aba4`. The working snapshot was reconstructed from that commit's 341 tracked blob hashes; the separate modified V5.1.194 checkout was not used or changed.

## Change

The Cards overview and Flashcard report use one in-memory, 15-second read snapshot. Simultaneous entry shares the same in-flight load. A successful rating or card edit invalidates it, and the report has an explicit **Refresh data** action. After the freshness window, opening either view reloads from Supabase. Failures are not cached. This leaves the guarded rating, SRS schedule, review history writes, recovery protocol, database and authentication unchanged.

The new module is included in the service-worker install assets; the preview release cache and entry assets advance to V5.1.211. The standalone Flashcards app remains a fallback. There is no new service, package dependency or API spend.

## Evidence

The V5.1.210 source separately fetches all `cards` and `reviewhistory` in 1,000-row pages for each view. With 5,159 cards and 14,485 history records, overview then report entails 42 GETs. A controlled Node model with representative synthetic row counts and 40 ms simulated delay per page, seven runs per variant, measured:

| Sequence | Requests | Synthetic JSON bytes | Median elapsed |
| --- | ---: | ---: | ---: |
| V5.1.210 overview, then report | 42 | 7,440,560 | 1,281 ms |
| Shared 15-second snapshot | 21 | 3,720,280 | 651 ms |

This is a request and payload model, **not** an observed iPhone, browser, Supabase or real-network latency. Actual payload sizes, client parsing and painting, and cold/warm iPhone p50/p95 remain to be measured. The 15-second window trades a bounded possibility of stale cross-device data for fast immediate navigation; the refresh action bypasses the window. The normal Flashcard overview still requires a full cold read.

## Validation and release gate

- Production-baseline `npm test`: 713/713 before modification.
- Focused loader/report tests cover row completeness, deduplication, expiry, explicit refresh, write invalidation wiring and error retry.
- Full candidate suite: 717/717 after adapting the existing save-failure test to assert invalidation only on success.
- Local browser preview on the V5.1.211 development origin loaded the Cards overview and report from the existing read-only collection. The report's Refresh data action reloaded successfully. A 390 × 844 browser viewport showed the back and refresh controls, range filters and summary without horizontal overflow; this was not a real iPhone/PWA check. No rating was submitted.
- `git diff --check` and release-asset checks before PR.
- **Outstanding:** run cold and warm request/byte and visible timings on desktop and real iPhone Safari/installed PWA, including return from report, a successful controlled rating, two-device freshness and interrupted/network failure. Use a synthetic account for rating timing; do not write real learner history for measurement.

Rollback is to V5.1.210 source and cache, preserving all remote and local learner history. Do not merge or deploy this candidate until the device acceptance and release decision.
