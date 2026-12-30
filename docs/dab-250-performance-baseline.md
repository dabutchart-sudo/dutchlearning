# DAB-250 · Zin performance baseline

## Evidence already accepted

- The owner approved the [PWA-first decision](zin-6-architecture-decision.md). The live version is Zin V6.0.6, main `cf1f7cc`. The existing web and standalone Flashcards routes provide the fallback. Native delivery remains a separate product decision.
- The owner already passed cold and warm Cards and report timing on iPhone and desktop, including requests, payload size, median and 95th percentile. The device figures were not supplied. Keep them recorded as accepted qualitative evidence and retain the published model only as a historical model. [DAB-253](https://linear.app/dabutchart/issue/DAB-253)
- Reuse general iPhone navigation, installed PWA and offline acceptance, actual Home Screen sign-in and preserved history, and the one cross-device Flashcard rating. These confirm the paths work on the devices. [DAB-251](https://linear.app/dabutchart/issue/DAB-251) · [DAB-285](https://linear.app/dabutchart/issue/DAB-285) · [DAB-214](https://linear.app/dabutchart/issue/DAB-214)

## Synthetic timing check

The preview serves the V6.0.6 UI with local fixtures containing 5,159 cards, 14,500 ratings and 1,850 Learning attempts. The fixture adds a 40 ms delay per data request. External connections and service workers are disabled. The preview acknowledges and discards synthetic writes. It uses its own browser origin and fixture identity. It does not connect to production or use the trial enrollment.

**Run check** collects 20 samples per path. Home → Learn → Home times warm navigation. Guarded rating times the scheduling snapshot, update and history request. Signed-in Learning sync reads the existing synthetic account, snapshot and two attempt pages, then uploads a slightly newer synthetic snapshot. The timings are input-to-visible update in the browser. Payload bytes exclude headers and transport overhead. Wait time merges overlapping request intervals. JSON parse time covers the synchronous parser, while other elapsed time includes browser work, render scheduling and test observation. Background sentence flags and separate Cards completion reads are excluded from the path request counts.

To reproduce the device timing, use the same private Wi-Fi as the Windows host and open the benchmark in the browser being measured. Tap **Run check** and leave the page onscreen until **Done**. The owner has completed the desktop and iPhone Safari runs. No further device runs are needed for DAB-250.

To reproduce the preview, run `node preview/performance/serve.mjs`. It binds to `127.0.0.1:8789` by default. On the private benchmark network, pass the Windows LAN IPv4 address and port as arguments. Do not expose the fixture port publicly.

## Windows desktop benchmark

Headless Chrome 159 at 1280 × 900, 20 samples per path, with the local 40 ms fixture delay. The browser recorded zero off-origin requests and no resource or page errors.

| Path | Elapsed p50 / p95 | Requests | Response / request body bytes | Median request wait | Median JSON parse |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home → Learn → Home | 350 / 776 ms | 0 | 0 / 0 | 0 ms | 0 ms |
| Guarded rating | 223 / 587 ms | 3 | 363 / 281 | 174 ms | <1 ms |
| Signed-in Learning sync | 443 / 467 ms | 5 | 1,232,752 / 557,468 | 360 ms | 3 ms |

Navigation spent its measured time on client work and frame scheduling. The rating and sync medians spent most of the time waiting on requests in this fixture. These timings describe desktop Chrome and a controlled LAN fixture.

## Owner device timings

Twenty samples per action on the Ally in Chrome and on iPhone in Chrome and Safari. Requests and payload sizes matched across all three runs.

| Path | Ally p50 / p95 | iPhone Chrome p50 / p95 | Requests | Response / request body bytes | Median wait, Ally / iPhone | Median JSON parse, Ally / iPhone |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home → Learn → Home | 150 / 151 ms | 167 / 167 ms | 0 | 0 / 0 | 0 / 0 ms | 0 / 0 ms |
| Guarded rating | 175 / 187 ms | 242 / 346 ms | 3 | 363 / 281 | 147 / 193 ms | 0 / 0 ms |
| Signed-in Learning sync | 283 / 315 ms | 491 / 525 ms | 5 | 1,232,752 / 557,468 | 257 / 363 ms | 1 / 4 ms |

The owner’s iPhone Safari run supplies the remaining mobile timing baseline.

| Path | iPhone Safari p50 / p95 | Median request wait | Median JSON parse |
| --- | ---: | ---: | ---: |
| Home → Learn → Home | 166 / 167 ms | 0 ms | 0 ms |
| Guarded rating | 243 / 322 ms | 190 ms | 0 ms |
| Signed-in Learning sync | 508 / 904 ms | 373 ms | 4 ms |

Safari sync had a similar median to iPhone Chrome and a higher 95th percentile, 904 ms versus 525 ms. Median request wait was the largest measured component of Safari sync. This run does not identify the cause of the slower samples or measure live Supabase latency. The Ally desktop and iPhone Safari baselines complete DAB-250 alongside the existing Cards/report timing and functional PWA passes. The owner-approved PWA-first decision stands.
