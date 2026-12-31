# Dutch Learning — Development

## Current production state

- Production source: `origin/main` at `cf1f7cc`.
- Current documented release: **Zin V6.0.6**.
- Production study origin: `https://dabutchart-sudo.github.io/dutchlearning/`.
- Delivery: GitHub Pages / installable PWA.
- Persistent signed-in state: Supabase.
- Home is the course-journey entry; the normal Learning session contains 20 questions.
- Ordinary daily practice offers one skippable spoken Dutch response by default, within the daily 20. The listening preference and written proofs remain as before.
- Mastery and retention proofs remain finite written checks.
- Integrated Flashcards are the accepted normal platform. The standalone app remains a reversible fallback.
- Automated regression tests run with `npm test`.

Production is live learning software containing genuine learner history. Documentation changes do not themselves change application behaviour, learner data, deployment, or schema.

## New chat handoff — 30 December 2026

Start with `AGENTS.md`, `DESIGN.md` and the [Dutch Learning project in Linear](https://linear.app/dabutchart/project/dutch-learning-def4ff87bd4f). Windows is the active development environment in `C:\Users\bd528\Documents\dutchlearning-windows-dev`. The MacBook migration archive was accepted. Keep the archive, Mac worktrees and fallback installations until separate cleanup approval.

- **DAB-214** is the active 14-day production trial. The owner passed the live iPhone and Mac spot-check. The trial expires automatically on 13 January 2027 at 09:26 UTC. A one-time, read-only closeout review is scheduled on the Windows device at 10:00 UTC on the same day. The device must be available for the follow-up. Recommend closure or propose a wider trial after expiry. Any extension or wider rollout needs approval. [DAB-214](https://linear.app/dabutchart/issue/DAB-214)
- **DAB-250 and DAB-285** are Done. Ally and iPhone Safari timing acceptance and live iPhone Home Screen sign-in are on record. The benchmark and handoff docs are in draft PR #351 on `codex/dab-250-performance-baseline`. Production remains V6.0.6. [Draft PR #351](https://github.com/dabutchart-sudo/dutchlearning/pull/351)
- **DAB-212, DAB-241 and DAB-242** are Done. The owner confirmed Learning completion and **Learning synced** in Chrome after the vocabulary-briefing fix, both mastery choice and resume checks on iPhone, and the compact Course test and practice layout. Reuse the completed DAB-252 and DAB-254 checks for the Home resume label and Tests results. [DAB-212](https://linear.app/dabutchart/issue/DAB-212) · [DAB-241](https://linear.app/dabutchart/issue/DAB-241) · [DAB-242](https://linear.app/dabutchart/issue/DAB-242)
- **DAB-249** stays In Progress. No retained topic currently shows **Review needed**. Collect the installed-iPhone layout and signed-in reopen checks and complete one enabled **Review** during normal study when a genuine review is due. [DAB-249](https://linear.app/dabutchart/issue/DAB-249)
- **DAB-258** is Done. The assessment recommends keeping the finite 20-question Learning day. A weighted target could require an extra question after skipping speaking or show zero activity units for a completed mastery test. The assessment is recorded in Linear. [DAB-258](https://linear.app/dabutchart/issue/DAB-258)
- **Course roadmap.** A1.26 and A2.1 are published with their existing study gates. A2.2 is the next topic after A2.1 mastery and stays in the backlog until that gate is met. [DAB-196](https://linear.app/dabutchart/issue/DAB-196) · [DAB-198](https://linear.app/dabutchart/issue/DAB-198)

## DAB-250 — Zin performance baseline

The [PWA-first decision](docs/zin-6-architecture-decision.md) remains the approved direction. The [performance baseline](docs/dab-250-performance-baseline.md) combines the owner’s Cards/report acceptance with Ally desktop and iPhone Safari timings for navigation, guarded rating and Learning sync. In the synthetic Safari run, sync took 508 ms at the median and 904 ms at the 95th percentile. Existing iPhone sign-in and cross-device rating passes were reused. DAB-250 acceptance is complete. See [DAB-250](https://linear.app/dabutchart/issue/DAB-250).

## DAB-214 — V6.0.6 reviewed-example production trial

The [trial and database record](docs/dab-214-production-proposal.md) covers migration `20261230090930`, 18 exact-match approvals and activation following live verification of V6.0.6. The owner confirmed the same Hint and Reveal example for **ophouden** on iPhone and Mac and that one rating synced once. Device acceptance is complete. The enrollment ends on 13 January 2027 at 09:26 UTC. To stop early, disable the enrollment and reload Cards. V6.0.5 main at `78c89b7` is the app rollback source. See [DAB-214](https://linear.app/dabutchart/issue/DAB-214) for the release and closeout evidence.

## DAB-285 — V6.0.5 Home Screen sign-in

Settings → Account & sync accepts an emailed one-time code for the existing Learning account. The production sender delivered the code and existing sign-in link at 23:28 UTC on 29 December 2026 before the feature was enabled. The owner signed in from the existing Home Screen app and confirmed that recent iPhone answers and older online history were both present after sync. DAB-285 is Done. The Settings switch and recorded email template provide rollback. See [the sign-in record](docs/iphone-email-code-preview.md) and [DAB-285](https://linear.app/dabutchart/issue/DAB-285).

## DAB-255 — V6.0.4 optional sentence variety trial

The owner accepted both sets and the revised directions on iPhone and authorised production release of the same standalone activity. Learn offers Optional sentence variety with five F2 and fifteen optional A1.22 prompts. Typed comparison, self-check and skip remain session-only and ungraded. The candidate sentences stay outside Learning selection and the course and proof registry. The daily 20, scoring, proofs, schedules, learner history, auth, sync, providers and costs retain their current behaviour. Release cache: dutch-v6.0.4-20261226-sentence-variety. The switch in preview/variation-release.js disables the Learn entry and direct production route after republishing. Full rollback source is V6.0.3 main at a1952e1. See [the trial record](docs/dab-255-variation-pilot.md) and [DAB-255](https://linear.app/dabutchart/issue/DAB-255) for evaluation and deployment evidence.

## DAB-252 / DAB-254 — V6.0.3 Tests and Home presentation

The owner passed the focused iPhone spot-check and explicitly approved the production release of PR #339. Tests shows the incorrect count and overall accuracy from saved results, alongside the formal pass/fail and direction breakdown. Home labels the existing action Resume mastery test when an in-progress mastery test must resume. The daily allowance, the unanswered-mastery choice, test scoring and resume logic, learner history, sync, services and costs are unchanged. Release cache: dutch-v6.0.3-20261226-tests-home. Rollback source is V6.0.2 main at 89f1563; preserve learner storage and both Flashcards paths. Linear records the live verification.

## DAB-282 / DAB-283 — V6.0.2 optional speaking Practice production release — 23 December 2026

The owner confirmed every device check passed on iPhone and Mac, including both approved speaking exercises, and explicitly authorised production release and closing both stories. From V6.0.1 main `784c332`, promote the tested three familiar-sentence activity from Experimental to optional Practice. A single Learn entry opens the existing isolated speaking page on the production HTTPS origin, with a visible return link and optional-session wording. Direct production access and the Learn entry are controlled by a Practice-only release override. Reuse the exact exercise controller, familiar course IDs, browser speech recognition, device Dutch playback, scoring, reveal, feedback, typed fallback and session-only results accepted by the owner. The existing daily speaking beat, topic-specific assessed-speaking/paid transcription Practice activity, proof and scheduler paths, learner history, recovery, authentication, Supabase functions and cost caps remain intact. The optional page has no learner-state access or write paths, and makes no application TTS or transcription requests. No new provider or paid service. Production V6.0.2 cache `dutch-v6.0.2-20261223-speaking-practice` includes the four optional page assets for offline loading with typed fallback where speech is unavailable. Rollback source V6.0.1 main `784c332` or disable the Practice-only release override and republish. Both Flashcards routes remain available.

Release preparation passed 71/71 focused and 765/765 full Windows tests. Isolated local browser verification opened the V6.0.2 Learn entry, followed the real optional page route, checked a synthetic typed answer, returned to the app and confirmed daily usage remained 0/20. A real browser service worker installed the candidate cache and all four speaking assets, retired a synthetic V6.0.1 cache for the same scope, and preserved an unrelated cache and learner-storage marker. Owner-confirmed microphone recording, Dutch audio and responsive iPhone/Mac evaluation from DAB-283 are reused; native pickup of the installed V6.0.2 PWA remains a post-release device check. No genuine learner data was accessed for this validation.

PR #337 release head `bacaf14d8bfadda19aa9283573ab818d0d76ba5a` passed GitHub Tests [51319135882](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51319135882) and push checks [51319125245](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51319125245). Merged as `f43ca0e0702d4364ded3e8587f688c709e3bfc77`; post-merge [Tests 51319402521](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51319402521) and [Pages deployment 51319399432](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51319399432) succeeded. Direct public HTTP verification confirmed V6.0.2, the cache identity and all four speaking assets plus the Learn integration against release source (normalising Windows line endings). The live [optional speaking page](https://dabutchart-sudo.github.io/dutchlearning/preview/speaking-experiment.html) rendered both prompts correctly, Back to Zin, and the enabled microphone/audio controls. The owner-confirmed device evaluation and authorised production release satisfy DAB-282 and DAB-283; both are Done. Installed-PWA pickup remains the ordinary post-release confirmation. No change to production learner data, schema, authentication, existing provider cost or recovery paths.

## DAB-282 — Experimental pronunciation practice and spoken recall — December 2026

Owner direction following DAB-257 and V6.0.1. Development starts from verified production main `784c332af7d26205706a587cf73ce5798f83aba9` on `codex/dab-282-speaking-preview`. [DAB-282](https://linear.app/dabutchart/issue/DAB-282) covers the isolated initial implementation; [DAB-283](https://linear.app/dabutchart/issue/DAB-283) covers physical device evaluation and the owner decision on any optional Practice release. DAB-257 remains Done.

The standalone route `preview/speaking-experiment.html` offers two modes with a finite three-sentence sample. It loads the real course registry and selects only the coffee sentence already encountered in the owner's V6.0.1 preview (`F2-21b10f27c483`) and two practice sentences used in owner-reviewed A1.23 and S1 lessons (`A1.23-p-01`, `S1-p-12`). The supplied IDs are explicit exposure evidence for this small experiment; the preview does not load or infer anything from the learner's production history. No duplicate text bank or unseen proof item is introduced.

- Pronunciation practice is supported reading aloud with Dutch and its English meaning visible. Matching recognised words does not establish pronunciation quality.
- Spoken recall initially shows only the English meaning. Reveal Dutch is optional without penalty. Once the model has been presented through a reveal, feedback or another mode within the preview, subsequent recall attempts for that sentence are assisted. Each unseen-in-preview sentence can still receive an independent recall attempt.
- The existing `assess` and `correctiveFeedback` functions compare recognised words, including validated alternatives for recall. Reading aloud compares the displayed sentence. Exact matches, near matches and different words receive distinct, supportive feedback with the correct model and translation. A fresh recording or explicit typed fallback is available. A missing, denied, interrupted or unavailable microphone/recognition service produces an error message and no answer result. Typed attempts are separate writing diagnostics and never speaking evidence.
- Dutch model playback reuses the existing device Dutch voice path in `src/ui/speech.js`. Recording uses the browser recognition path already used by daily spoken questions. The isolated preview makes no paid application service calls, has no provider keys, and stores neither audio nor response history. Browser speech recognition may require network access and browser microphone permission. The Windows loopback origin is secure for browser recognition; ordinary LAN HTTP cannot guarantee microphone support on Safari/iPhone. Audio playback can be retried if unavailable. All temporary responses and support classifications are lost on refresh. A retry is optional after feedback, with no addition to daily study, mandatory repeat loop, or permanent evidence.

Files: `preview/speaking-experiment.html`, `preview/speaking-experiment.css`, `preview/speaking-experiment-ui.js`, `preview/speaking-experiment.js`, `preview/serve-speaking.mjs`, `src/ui/speech.js` (exports the existing device voice helper and lets a caller invalidate delayed playback), `tests/speaking-experiment.test.js`, `DESIGN.md` and this record. The preview server allowlists the experimental page, its necessary content, scoring and speech assets; it serves only GET/HEAD, no production study page, service worker, account, secrets or writable service route. The preview is local-only by default, with an optional specific private-LAN address for layout evaluation. No production version/cache changes, learner-data writes, account access, schema, authentication, provider strategy, paid calls, mastery, recall statistics, scheduler or Flashcards changes. Rollback is simply leaving the preview and the unmerged branch. Keep the V6.0.1 production app and both Flashcard paths available.

Windows validation passed 42/42 focused and 761/761 full tests, including synthetic recognition, request denial, microphone and service errors, missing API, cancel/stop/stale events, alternatives, independent versus assisted mode/retry, audio lifecycle, finite sequence and preservation of synthetic learner state. Isolated browser checks verified English-only recall, reveal, pronunciation, matching and mismatching typed feedback, three-question sequence, no horizontal overflow at 320/390px and a reachable Check Answer with 44px controls. The browser exposed the recognition API and Dutch playback completed its browser event path; actual microphone input and audible output still need owner/device confirmation. HTTP probes of the localhost preview returned 200 for the page and 404 for production app, service worker, persistence, credentials, TTS route and synthetic POST. Windows' Wi-Fi profile was Public and the new temporary LAN firewall rule could not be created without administrator rights; the previous DAB-257 preview was left intact. Use `http://127.0.0.1:8794/` on the Ally for evaluation. Secure transport for the physical iPhone/Mac microphone check remains a DAB-283 gate. The preview is unmerged and undeployed.

Adaptive exercise selection, Dutch-only reading, audio-only listen-and-repeat, speaking progress reporting, mastery/retention and advanced pronunciation assessment are future product decisions documented in DESIGN.md. No such functionality is implemented here.

23 December 2026, DAB-283 device-evaluation delivery: the owner requested iPhone and Mac microphone and Dutch playback access. An [owner-only HTTPS preview](https://zin-speaking-preview-dab283.dabutchart.chatgpt.site/) is now available after ChatGPT sign-in. It is a separate private static Site derived from the tested draft PR #337 candidate `04610e5`, with a generated snapshot containing only the three familiar validated sentence IDs and identical exercise controller, scoring and device speech helper. The hosting deployment succeeded; authenticated HTTP verification confirmed all expected page markup and byte-identical preview JavaScript, snapshot and speech helper without a restrictive microphone permissions header. The public-facing sign-in challenge and owner-only access policy were verified. Reuse the existing 761 passing tests and layout verification; actual microphone recognition and audible Dutch on physical iPhone and Mac remain the owner's evaluation. DAB-283 remains In Progress. No production deployment, app or learner account connection, data, recording storage, schema, provider or paid application service change.

## DAB-257 — V6.0.1 production release — 22 December 2026

From the V6.0.0 production source `4dc46f6`, Settings now groups Learning (including the existing Flashcard review preferences), Account & sync, Data management and Advanced. The owner reviewed the device preview and requested removal of the guidance-only Appearance & accessibility section because it has no adjustable settings. The existing email sign-in, sign-out, Sync now and sync status remain reachable. Install/offline guidance, destructive Learning reset and developer controls use disclosures. The production standalone Flashcards fallback is linked from Data management. The question examples remain development-only and return to the separate Settings destination.

Existing preference keys, values, Learning/SRS data and the recovery codec/API are retained. Import still requires confirmation and now refuses to complete if the intended real/sandbox repository changed while its file was being read. Reset keeps its explicit confirmation and is absent in the Learning sandbox. A delayed account check cannot bind controls to an abandoned Settings view. Authentication logic, ratings, provider/quota, schema and storage formats are unchanged. No production learner data, browser storage, services or cost were accessed or modified for implementation/testing.

Owner-approved follow-up: remove the speech preference from Settings and offer one spoken Dutch response in ordinary daily practice by default, including on older saved states with the legacy preference off. The existing spoken-response recognition path is retained; no new provider or paid transcription path is introduced. The offer is normally due after six answers and selects a familiar compatible practice sentence if available. It remains available during weaker practice without consuming queued written mastery recovery. Skip converts the same item to typing, stops active speech capture and marks the daily speaking offer used without awarding speaking evidence. Written proof/independent maintenance questions, extra practice, the 20-question ceiling and existing listening preference are unchanged. Legacy stored speaking values are retained for backup compatibility; new learners default to on.

Initial Windows validation passed 50/50 focused tests and 744/744 full `npm.cmd test`. The dictation assertion uses the already verified LF/CRLF-compatible Windows migration fix. The follow-up added regressions for older disabled preferences, repeated misses, one skippable question and preserving written recovery; its 48/48 focused and 746/746 full tests passed. Isolated Chromium at 320, 390, 430 and 1280px revalidated the four groups, labelled controls, checked 44px minimum targets and no horizontal overflow. The synthetic recovery drill again preserved preferences, learner identity, attempts and unrelated storage across export/reset/import and damaged-main recovery. A browser simulation also verified receiving the default spoken item from an older disabled preference, aborting capture when skipped, preserving the pending item, counting one typed answer and not repeating the spoken question. External application connections were blocked and zero HTTP writes occurred.

The owner approved the revised device preview and explicitly authorised production release on 22 December 2026. Release version is V6.0.1 with cache `dutch-v6.0.1-20261222-settings-speaking`. The live installed-PWA update and actual spoken response remain device checks; the owner also requested an isolated spoken-question preview after release. Use only synthetic state for reset/import verification. Rollback source is V6.0.0 main `4dc46f62c8abfbe21d4cd924b8e394bd108ebe51`, preserving existing learner/recovery storage, both Flashcard routes and current Supabase/provider services. The owner accepted the revised Settings and explicitly authorised the release and closure.

Release-specific focused checks passed 78/78 and the full versioned suite passed 746/746. The isolated Chromium V6.0.1 service worker installed candidate assets, retired only the V6.0.0 cache for the same origin scope, preserved an unrelated cache and synthetic learner-storage marker, and served the updated Settings/app assets offline. No genuine learner history was used.

PR #313 exact head `da87010f40e78d657b8e3a73e3ec49e6fc947003` passed GitHub Tests `51036504172` and merged as `7479945a12cad26576005210783489b285e973c0`. Post-merge [Tests 51036786421](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51036786421) and [Pages deployment 51036782876](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/51036782876) succeeded. The published `package.json` directly reported V6.0.1; the merged service-worker source has the new scoped cache identity. Direct navigation to the public service-worker source was blocked by the browser. DAB-257 is Done in Linear. Live installed-PWA pickup and hardware spoken-response evidence remain device checks; a separate isolated sample spoken-question preview was requested. No production learner-data, schema, authentication, provider or cost change.

## V6.0.0 verified production release — 18 December 2026

V6.0.0 is the release version for PRs #302/#303 because they replace the primary navigation contract with Home, Learn, Cards, Tests and Progress, separate Settings, and materially reshape Cards/report presentation. This is a major learner-facing information-architecture release while preserving V5 saved-state, learning, scheduling, proof, SRS and service contracts.

Package/asset version is 6.0.0 and the cache is `dutch-v6.0.0-20261218-home-tests-cards`. Automated 320/375/390/430px Chromium sweeps found no horizontal overflow in Home, Learn, Tests or Progress. They also found and corrected a 42px Progress sub-navigation target; it now has a 44px minimum with regression coverage. The complete pre-release-metadata suite passed 738/738; the final candidate passed 739/739 plus 54 focused release/cache/mobile/origin/speech checks and `git diff --check`. Browser 200% zoom retained zero horizontal overflow and 44px controls. These automated checks do not claim native Dynamic Type or VoiceOver acceptance.

The owner explicitly authorised merge and deployment with the disclosed physical-device checks outstanding. PR #302 merged as `63232444233a2e810ce95c2940863e905eb08aa0`; PR #303 then retargeted to `main`, passed its exact-head checks and merged as `258c665119e9f368d2a647598fb2f8b70b0d18ae`. Post-merge [Tests run 50328275386](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/50328275386) and [Pages deployment 50328277080](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/50328277080) succeeded. The public package, HTML, service worker, reporting module and Progress CSS serve the V6.0.0 release version, cache, assets and 44px fix.

Native VoiceOver/Larger Text, installed-iPhone-PWA lifecycle and genuine signed-in two-device freshness remain mandatory post-release acceptance checks; they have not been waived or claimed complete. No learner data, schema, authentication, provider, protected function or paid service was changed by the release. The standalone Flashcards fallback remains available. Rollback source is V5.1.210 `2218389b5f06268c236323f7789305b16079aba4`; preserve all compact-storage readers and learner history. See [the release record](docs/v6.0.0-release-candidate.md) for included scope, the consolidated owner session and rollback.

## Draft PRs #302/#303 — phone validation, 17 December 2026

The Home/Tests navigation and reporting candidates have passed 738 automated
tests and isolated Chromium/WebKit phone-viewport proof, resume, Cards rollback,
retry, loading and offline-cache checks. Focused fixes cover saved-proof resume,
selected navigation, contrast, touch targets and stale asynchronous responses.
The owner reported a phone-preview pass for navigation, saved-test typing and
the three-card batch on 17 December. Broader browser/keyboard coverage,
accessibility, installed-PWA and genuine cross-device checks remain unverified.
No production deployment or learner
data change occurred; production remains V5.1.210. See
[the validation record](docs/zin6-phone-validation-302-303.md) for evidence,
performance limitations, remaining gates and rollback.

## Compact Course actions — V5.1.209, 4 December 2026

The owner supplied a V5.1.208 screenshot, crossed out the current-card test-status panel and shared-allowance warning, requested side-by-side buttons labelled Mastery Test and Practice, and explicitly authorised publication when complete. Course path now omits that panel and warning. Eligible Test/Practice controls use two equal columns, 48px minimum touch height, short visible labels (Retention Test for retention), and preserved accessible start/continue/retake names. The shared action renderer applies the same button layout to topic detail. Topic information retains detailed timing; the separate pending-retention date remains visible.

Runtime changes are src/ui/course-overview.js and src/ui/course-overview.css only. Existing focused rendering/readiness/unanswered-mastery tests assert the new appearance while protecting choice, eligibility and daily limits. The engine, test/practice routing, unanswered-proof safeguard, history/exposures, scoring, scheduling, schema, authentication, audio/speech, services and costs are unchanged. No dependency or new asset. DESIGN.md records the approved presentation. Cache: `dutch-v5.1.209-20261204-compact-course-actions`. Full release-source validation and deployment are verified separately. The owner checked and accepted the compact layout. [DAB-242](https://linear.app/dabutchart/issue/DAB-242) is Done. Rollback is V5.1.208 main `52cadf7`, retaining all history, storage codecs, recovery content and both Flashcards paths.

## Unanswered mastery choice — V5.1.208, 4 December 2026

The owner explicitly authorised publication of PR #279. Before any submitted mastery answer, returning to Learning offers Continue mastery test or Practise instead. Continue preserves the exact selected proof/question. Practice clears only that unanswered selection/pending question, retaining all exposure history, reports, answers and daily usage, and the existing vocabulary briefing. Once an answer is submitted, correct or incorrect, the existing locked resume behaviour remains. Retention is unchanged. A matching saved answer or inconsistent proof blocks release.

The implementation passed all 707 tests and 31 focused checks; release-source tests, CI and deployment are verified separately. No production learner-data write, schema, authentication, provider, service or running-cost change; no dependency or new asset. Cache: `dutch-v5.1.208-20261204-unanswered-mastery`. The owner confirmed on iPhone that leaving before the first answer preserves the choice to continue the test or practise, and that reopening Learning after the first answer resumes the same test. [DAB-241](https://linear.app/dabutchart/issue/DAB-241) is Done. Rollback is V5.1.207 main `fde358a`, preserving history, exposures, storage codecs, F4 recovery, current test visibility and both Flashcards routes. Shown test questions stay exposed and cannot be reused as unseen.

## Course test visibility — V5.1.207, 1 December 2026

The owner explicitly authorised publishing PR #276 after disclosure that browser/device acceptance remains outstanding. The current Course topic now shows a compact test-status strip, readiness or retention date, and direct Test/Practise actions when eligible. Explanations and the latest result remain in closed disclosures. Test rechecks eligibility and retains proof preparation; Practice retains its vocabulary briefing; saved-test resume bypasses the practice briefing. Shared-allowance copy distinguishes mastery’s twenty questions from retention’s ten.

The full 698-test implementation suite and 60 focused checks pass. Release-source tests, GitHub checks and Pages deployment are verified separately. No learner-data, daily-limit, proof-standard, scheduler, persistence, schema, authentication, audio/speech implementation, provider, service or cost changes. No new runtime asset/dependency. Cache: `dutch-v5.1.207-20261201-test-visibility`. Installed-iPhone/PWA/Mac layout and action-flow acceptance remain outstanding; no genuine study session is used for release verification. Rollback is V5.1.206 main `7627a43`, preserving F4 recovery content, storage codecs, keyboard and Flashcard fixes, learner history and both Flashcards paths.

## F4 proof-capacity recovery — V5.1.206, 1 December 2026

The owner explicitly authorised publishing the tested DAB-239 candidate. Forty additive F4 proof sentences restore the current learner’s unseen pool from ten to fifty using earlier nouns and existing describing-with-zijn patterns. Original sentence IDs, exposure history and test results remain intact. The finite daily allowance, proof standards, scheduler, persistence, schema, authentication, provider and costs are unchanged. No new runtime asset or service. Cache: `dutch-v5.1.206-20261201-f4-proof-recovery`.

The three focused regressions and complete 685-test candidate suite pass; release-source validation and deployment are verified separately. Read-only replay permits mastery on 2 December and keeps 1 December closed. Real iPhone/PWA cache/version and offer acceptance remain outstanding. Rollback is V5.1.205 main `64a68b6`, retaining all storage codec/readers, keyboard fixes, Flashcard word guard and both Flashcards routes. No learner-data write or history reset is required. This is finite additional capacity, not an unlimited question supply.

## Flashcard target-word guard — V5.1.205, 26 November 2026

The owner confirmed the V5.1.204 textbox follow-up resolved the reported iPhone Chrome/SwiftKey issue; DAB-215 is accepted for that device/blocker. Other platforms are not claimed verified. The owner then explicitly authorised publishing the Flashcard example fix in PR #248. Its branch is reconciled with V5.1.204 `c0a1c85`, retaining the keyboard fix and all storage codec/readers.

The target-word guard rejects cached synonym substitutions such as stoppen for ophouden at display time, accepts recognised conjugated/separated forms, and falls back to the existing saved example when uncertain. The chosen Dutch/English pair stays stable across Hint and flip. This is lexical validation, not a guarantee of grammar, translation or intended word sense. A saved original is not automatically linguistically reviewed. DAB-214's broader audit/review policy remains Backlog and is not implemented by this release.

Runtime change: `src/engine/sentence-bank.js`; regression coverage: `tests/sentence-bank.test.js`; documentation: this file and `docs/flashcard-integration.md`; release/cache references: index.html, package.json, sw.js, README and the existing assertion in tests/speaking-practice.test.js. Cache: `dutch-v5.1.205-20261126-flashcard-word-guard`. No new asset/dependency, extra generation, cache rewriting, ratings/scheduling/daily-limit change, learner-data/schema/authentication change, protected-function deployment or new cost. Both Flashcards platforms remain available.

Validation: all 682 release-source tests and 24 focused sentence-bank/cache/Flashcard checks pass; syntax and whitespace checks pass. The exact release diff preserves V5.1.204 keyboard and storage-codec source. No real learner data or paid services were used in the tests. Actual iPhone Flashcard Hint/flip/rating acceptance remains outstanding; deployment does not imply device acceptance. Rollback is V5.1.204 `c0a1c85`, retaining the accepted keyboard fix, all codec/readers, history, caches and both Flashcards paths. Do not clear browser data.

## Keyboard-aware study layout — V5.1.203, 26 November 2026

The owner reported that iPhone Chrome with SwiftKey hides the typed answer and explicitly requested implementation, then production release with device checks outstanding. The fix is isolated on V5.1.202 main `8fd017f`, preserving all storage codec/readers and excluding unrelated local candidates. A focused question input plus a visual viewport reduction greater than 120 CSS pixels activates a compact study shell using the actual visible height and offset. The card scrolls instead of clipping; Check Answer is sticky within the card and the four navigation destinations stay available. The focused input scrolls above the action. Blur before a button click keeps the layout steady until the keyboard closes. Leaving study or zooming restores normal layout; missing VisualViewport retains the previous shell.

Files: `src/ui/shell.js`, `src/ui/shell.css`, `tests/study-viewport.test.js`, version/cache references in `index.html`, `package.json`, `sw.js`, `tests/speaking-practice.test.js`, README and this record. No new dependencies/assets. Cache: `dutch-v5.1.203-20261126-keyboard-layout`. No change to daily limits, proofs/readiness, teaching, scoring/evidence, learner data, scheduler, persistence/codec, schema, authentication, protected functions, audio/speech implementation, provider or costs. No production learner-data access. Both Flashcards platforms remain available.

Validation: focused viewport/mobile/shell checks pass 18/18; all 676 release-source tests pass. JavaScript syntax and exact release diff checks pass. Browser rendering could not be verified: execution policy denied a local preview HTTP server, and browser policy rejected the local diagnostic file. Real iPhone Chrome/SwiftKey, Safari and installed-PWA checks remain outstanding: type/check, hold/release help, long prompt/missing letters, toolbar movement, keyboard dismiss/reopen, navigation, ordinary layout restoration and audio/speech controls. Owner requested release despite these explicitly disclosed limitations. Related DAB-194 was reviewed; no completed milestone status was changed.

Rollback: revert this release's shell changes and version/cache bump to the V5.1.202 source `8fd017f`; preserve the V5.1.202 storage codec and all readers, all learner history and the standalone Flashcards fallback. Never clear browsing data or roll back to an older codec-unaware release.

## Chrome storage reduction — V5.1.202 released, 25 November 2026

The owner reported that V5.1.201's storage error still blocked practice in Chrome. Safari sign-in had not completed; switching the iPhone default browser still opened the emailed link in Chrome. The owner requested resolving Chrome storage directly. V5.1.202 was developed from V5.1.201 `a2fa22b`; the owner separately approved the expanded local storage change and its release. No live learner-data or authentication changes were made during verification.

The owner explicitly approved extending lossless compaction to both local Learning copies after the recovery-only checkpoint still failed at the main save in WebKit. Branch `codex/compact-storage-recovery` now keeps large main/recovery snapshots in a versioned dictionary envelope. Repeated keys/strings are stored once; every field and answer is reconstructed, including unknown fields and Unicode. Complete round-trip verification precedes each atomic replacement. Small/non-beneficial snapshots stay raw, and all existing raw V5 snapshots remain readable. No history, recovery copy, unrelated browser key or recovery platform is deleted. A genuine save failure remains a failure. Unreadable compact copies cannot silently initialise a new learner.

Files: `src/engine/recovery-storage.js`, `src/engine/persistence.js`; shared readers/writers in `src/ui/{v51,daily-chrome,flashcards-preview,contextual-recall,independent-recall,production-progress,visual-generation-ui,visual-semantic-review-ui}.js`; `tests/compact-recovery.test.js`, `tests/compact-sync.test.js`; version/offline assets in `index.html`, `package.json`, `sw.js` and the existing cache assertion in `tests/speaking-practice.test.js`; this record. Cloud payloads, portable exports/imports and the V5 learner data model remain ordinary JSON. Cloud policy, Supabase schema/authentication/configuration, scheduling, daily limits, scoring, audio/speech, services, costs and both Flashcards platforms are unchanged. No dependency is added. Release cache: `dutch-v5.1.202-20261125-compact-storage`.

Validation: all **672 automated tests pass**, covering complete history/Unicode/unknown-field round trips, main save failure, missing/invalid/unrelated recovery, advanced same-day recovery, corruption, unchanged-state compaction and writes, daily completion, portable import/export, real sync-function upload/download and decoder-preserving rollback. Native-quota phone-width Chrome and WebKit both reproduce V5.1.201's failure. The final candidate opens F5, saves one synthetic answer, retains all 3,500 earlier synthetic attempts, resumes after reload, opens Progress and exports complete ordinary V5 JSON. Both local snapshots shrink from approximately 1.30 million to 0.74 million characters (about 43%). No page errors. Separate two-profile browser checks in both engines use a mocked cloud: populated upload, empty-local download without overwrite, second-device update and first-device refresh all pass with plain V5 remote objects. All actual backend writes are blocked; no real learner data is used.

The candidate service worker installs the new codec. Chrome reopens compact history and completed daily status with the browser offline. WebKit's automation offline-toggle produces an internal navigation error; its cached reopen instead passes with the local test origin unavailable. That test changes only the preview response identifying localhost as genuine so the existing PWA install path runs; production origin code remains unchanged. The owner confirmed on 26 November that the previous day's Learning was completed after the update, and that Chrome Settings shows their email and “Learning synced”. This accepts the reported practice blocker and displayed signed-in sync status. Transfer to a second physical device, installed-PWA/offline use on the actual phone and the precise device storage inventory remain unverified. Local storage remains finite.

Rollout: close older Zin tabs before opening V5.1.202, so an older reader cannot mistake compact state for missing data. Verify F5, an answer save/reopen and Settings sync on the actual iPhone. If the initially full store prevented the authentication library's storage probe, reopen after compaction before evaluating signed-in sync; authentication storage is never removed or changed by this fix. Export a current backup after upgrade. **Rollback must retain the codec and every shared reader. Do not simply redeploy V5.1.201**, which cannot decode compact main state. `COMPACT_LOCAL_WRITES=false` disables new compaction while continuing to read both representations; raw writes may hit the original quota and must fail visibly. That reader-preserving rollback is tested. Never clear browser history/progress as part of rollback. The owner’s 26 November confirmation of Learning completion and **Learning synced** in Chrome is recorded in [DAB-212](https://linear.app/dabutchart/issue/DAB-212), now Done. The separate direct-course-actions candidate remains unreleased and excluded.

Release: [PR #242](https://github.com/dabutchart-sudo/dutchlearning/pull/242) merged as `7552f10d9697f7b45c6220e951d076ad964fff02`. Both PR checks, [post-merge tests](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45686166133) and [Pages deployment](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45686164088) passed. All 13 changed published runtime/version files match the tested source byte for byte. The actual published release repeated the native-quota F5 start, simulated answer save, preservation of all 3,500 earlier synthetic attempts, reload, Progress and portable export checks in isolated Chrome and WebKit profiles with no page errors and all backend access blocked. A separate anonymous Chrome profile installed the published V5.1.202 codec/cache, reopened 2,500 synthetic attempts offline and preserved daily completion without offering question 21. Zero backend writes occurred and no real learner history was used or rewritten. The owner's 26 November confirmation supplements these release checks; second-device transfer and installed-PWA/offline acceptance remain separate.

## Practice start and constrained recovery backup — V5.1.201 release, 24 November 2026

[DAB-212](https://linear.app/dabutchart/issue/DAB-212/continue-practice-reliably-after-the-daily-vocabulary-briefing) addresses two V5.1.200 practice-start failures. After **Start practice**, the briefing navigated to Course, waited two animation frames and searched for its start button; a delayed save/render could finish after that search. Synthetic F5 checks reproduced that timing failure. The owner reported that reloading did not help and the vocabulary list remained visible. A read-only simulation using a private saved-state copy then reproduced `QuotaExceededError` in WebKit while refreshing the local recovery backup. That storage failure was not reproduced by the small synthetic fixtures and could leave the button unresponsive.

Branch `codex/practice-briefing-start` starts from production `f107e85`. The owner approved release and separately approved the focused local-persistence fallback on 24 November. If refreshing the recovery backup hits a storage quota, an already valid backup for the same learner is retained and the current save is attempted. No backup is deleted; missing/invalid/unrelated backups and non-quota failures still stop the save. Saving current progress must succeed, or an error remains visible. The retained backup can be older while storage is constrained; browser capacity remains finite and a current save that cannot fit still fails safely. The full current progress, history and JSON format are unchanged, and normal saves continue to refresh the backup when possible.

Briefing completion replays the original detached start or lesson control, as Practice anyway already does, without waiting for a Course redraw. Briefing-save errors are visible and retryable; asynchronous Course and proof-gate practice-start failures are reported. The once-per-day briefing, taught-word acknowledgement, existing proof-choice gate, daily limit, proofs, scheduler and scoring remain. No history reset, schema, authentication, sync-policy, audio/speech, protected function, provider or cost change. The separate unreleased `codex/direct-course-actions` candidate remains intact and must incorporate this fix before its future release.

Files: src/engine/persistence.js, src/ui/learning-session-refinements.js, src/ui/app.js, tests/persistence-quota.test.js, tests/practice-briefing-start.test.js and this note. The release updates index.html, package.json, sw.js and the existing cache assertion in tests/speaking-practice.test.js to V5.1.201 with cache `dutch-v5.1.201-20261124-practice-start`. No new runtime asset is added.

Validation: 64 focused release tests and all 659 tests pass. Phone/Mac synthetic checks cover existing/new F5 study, Course/topic entry, normal/delayed saves and the existing proof-choice → Practice anyway → briefing path. WebKit touch checks with a private saved-history copy confirm F5 opens, one simulated answer saves, every prior attempt remains unchanged, a valid backup remains, and reload continues. An injected current-save failure is visible, consumes no question and retries after storage recovers. Zero backend write requests occurred; live learner progress was not changed and no private state is committed. Installed-iPhone/PWA acceptance remains outstanding. PR #240 merged as `31fb361b46d23bcfec229aaf7cb4666afbdce69e`; both PR checks, [post-merge tests](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45503165031) and [Pages deployment](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45503163216) passed. Live index.html, package.json, sw.js, persistence, app and briefing code match the tested source byte for byte. Live WebKit touch verification repeated the F5 start, simulated answer save, complete earlier-history preservation, retained backup and reload checks with backend access blocked. A separate anonymous browser installed the new cache and reloaded offline successfully. The temporary private test copy was removed after verification. Rollback source is V5.1.200 `f107e85`; retain learner data and both Flashcards paths, and do not clear recovery storage during rollback.

## New-device email sign-in — V5.1.200 release, 22 November 2026

[DAB-210](https://linear.app/dabutchart/issue/DAB-210/show-the-email-sign-in-form-when-a-new-device-has-no-session) fixes a reproduced V5.1.199 first-sign-in block. A fresh anonymous browser receives `AuthSessionMissingError` from the SDK’s `getUser()`. The existing UI treated that normal signed-out state as a connection error and hid the email form; automatic Learning sync also showed an error. Branch `codex/new-device-sign-in` starts from production source `23fcbf5` in the reused isolated recovery checkout, leaving the primary checkout’s unrelated edits untouched.

The fix changes `src/ui/v51.js`, adds `tests/new-device-sign-in.test.js` and updates this note. Release preparation also updates index.html, package.json, sw.js and the existing cache assertion in tests/speaking-practice.test.js. The SDK’s `isAuthSessionMissingError` discriminator routes only a missing session through the existing email form and local-only sync path. Genuine network/API errors remain errors. Authenticated syncing, empty-local/populated-remote recovery, email-link handling, learner data, schema, authentication configuration, policies, Flashcards, scheduling, services and costs are unchanged. No new runtime asset is introduced. The owner approved production release on 22 November: V5.1.200 uses cache `dutch-v5.1.200-20261122-device-sign-in`.

Validation: 31 focused release tests and all 643 tests pass. A fresh anonymous browser reproduced the production error with the actual SDK; a browser-only source override then showed the working email form at 390×844 and 1280×800, without horizontal overflow on the phone. PR #236 merged as `21b2b206cedbcde655433281bea987eb7d5633b5`. Both PR test checks, [post-merge tests](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45035385909) and [GitHub Pages deployment](https://github.com/dabutchart-sudo/dutchlearning/actions/runs/45035385373) passed. Live index.html, package.json, sw.js and src/ui/v51.js match the tested source byte for byte. A fresh anonymous production browser confirmed the email form at phone and Mac widths, the new cache with the fixed sync script, and a successful offline reload with the form still available. Zero backend writes and zero emails were sent during this check. No account change or study answer occurred. Actual restored progress and the owner’s installed iPhone/PWA remain unverified until owner sign-in. Rollback baseline is production `23fcbf5` (V5.1.199); preserve learner data and both Flashcards paths.

## F2 proof reserve and retention explanation — V5.1.196 release, 26 October 2026

Branch `codex/f2-retention-recovery` starts from V5.1.195 `26272d5` in an isolated managed checkout and is reconciled with `origin/main` at `a54413d`, including the subsequent development question gallery. The existing question-gallery checkout is untouched. A live-page read confirms V5.1.195. The owner approved restoring F2 test material and explaining why an earlier due retention check takes priority over later-topic practice.

The release adds 108 distinct F2 written proof sentences and four practice introductions, using existing subject/verb/object combinations with `nu`. New proof rows require completed practice of every word; the original 110 F2 proof rows retain their eligibility. F2 reuses the existing F1 vocabulary recovery mechanism, including a 30-sentence mastery-and-retention reserve and practice preference when the original reserve is low. Mastery still uses 20 questions, retention 10, and all pass thresholds and daily limits are unchanged.

Course and the current topic explain the three-day wait, the earlier retention priority, the saved later-topic practice and continuation with the remaining daily questions after passing. The explanation is absent during the wait and after daily completion. A private read-only simulation confirms that the new reserve makes retention available and that a successful check returns to the later topic without changing its progress. No production learner state was written or exported into the repository.

Validation: 24 focused tests pass; `npm run audit:proof` passes. The full-suite result after baseline reconciliation is recorded in `docs/f2-retention-recovery-review.md`. Synthetic 390×844 phone and 1280×800 Mac rendering checks cover Course and topic details, no horizontal overflow and a reachable Course action. Dutch/English human review and installed-iPhone/PWA checks remain outstanding. The owner explicitly approved production deployment on 26 October. Release preparation sets V5.1.196 and cache `dutch-v5.1.196-20261026-f2-retention`, including the new module. PR #225 merged as `b5e8aaba8bd2b1ada2fa33bd8fdcb25a04966cca`; both PR test checks, the post-merge main test run and GitHub Pages deployment passed. Live index.html, sw.js, package.json, F2 recovery content, registry, vocabulary eligibility and Course UI match the tested source byte for byte. Independent language and installed-device acceptance are not claimed. No schema, authentication, sync, protected function, provider or running-cost change. Tracked as [DAB-207](https://linear.app/dabutchart/issue/DAB-207/add-an-f2-proof-reserve-and-explain-delayed-retention-priority), without personal learning results. See `docs/f2-retention-recovery-review.md` for capacity findings, acceptance and rollback.

## A2 syllabus target — 2026-10-16

The owner agreed a finite Zin A2 stage after A1. The map and the quality bar are in `docs/a2-completion-target.md`. A2.1, report a simple past event, is published in V5.1.188 and stays locked until A1.26 has been passed. The owner reviewed the locked course page and the revised sentences, then approved release on 17 October 2026. A2.2–A2.8 are not in the app. This release does not build A1.26. Daily limits, proofs, learner history, schema, authentication, and services are unchanged. Confirming V5.1.188 on the installed phone remains the check after release.

The production `generate-sentences` and `listen-tts` Supabase Edge Functions use the server-side `OPENAI_API_KEY`. Treat deployed functions, owner/Google authentication, quota controls, and the deliberate internal-auth boundaries as protected production contracts. Do not recreate or redeploy them from assumptions.

## Mastery retake timing — 2026-09-24

A failed mastery test becomes eligible on the next study day without eight successful remedial answers. The test still needs all 20 daily questions. Earlier saved failures are recognised from proof history without rewriting learner data. Retention failure behaviour is unchanged. Release cache: `dutch-v5.1.147-20260924-mastery-retake`.

## A1.7–A1.9 practice breadth — 2026-09-28

V5.1.148 releases the additive A1.7 negation, A1.8 question-word and A1.9 perfect-tense-with-zijn practice pools after owner phone acceptance. Each grows from 10 to 20 contexts. The lesson action remains visible on a phone while longer teaching content scrolls. Existing sentence IDs, proof material, mastery and retention rules, learner history, Supabase schema, authentication and services are unchanged. The offline cache is `dutch-v5.1.148-20260928-a17-a19-practice`. Rollback is to the V5.1.147 production commit; keep learner history and the standalone Flashcards fallback.

## DAB-176 fair tests and personal readiness — 2026-09-28

V5.1.149 added complete A1.7–A1.21 sentence vocabulary metadata, missing English meanings, clarified English “you” prompts, conservative accepted time-fronting, format-suitability scheduling and an automated content audit. The initial audit found 329 proof sentences containing at least one word absent from earlier or same-topic course practice. With owner-approved scope expansion, 151 curated practice contexts introduced those words before their topic's proof pool; the content-level audit reported zero gaps. New practice does not duplicate proof. Existing A1.9 perfect-tense verb slots and one A1.19 finite-verb index were repaired. A learner-specific gate counts completed practice answers, waits for at least 30 familiar-word unseen items before mastery (20 for mastery and ten held for retention), and waits for ten before retention. Normal practice favours contexts that make more proof items eligible. The 40-answer minimum and daily 20 remain; a lesson reveal or unanswered question does not count as practice. No learner-data, schema, authentication or service change was required. The offline cache was `dutch-v5.1.149-20260928-a1-fair-proof`.

## DAB-175 and phone Flashcards release — 2026-09-28

V5.1.150 adds versioned bilingual proof patterns for A1.7–A1.21. Original sentence IDs remain intact. The `npm run audit:proof` command counts only unique proof wording that does not collide with prior course exposure or current practice and uses vocabulary introduced by practice. The measured effective capacity is 90–124 per topic. Tests simulate three failed 20-question mastery days, a fresh passing 20-question day, and delayed 10-question retention for every topic, checking all 90 sentences are distinct. The phone Flashcards summary now shows its four figures on one compact row. The owner accepted the combined phone preview and approved production release. Existing learner-specific vocabulary readiness and safe capacity explanations remain in force. The 20/day limit, 40-answer minimum, written scoring, learner data, Supabase schema, authentication, and services are unchanged. The offline cache is `dutch-v5.1.150-20260928-proof-capacity`. Rollback is the V5.1.149 production commit and the standalone Flashcards fallback. A separate human Dutch-language review of the new proof sentences has not been recorded.

## DAB-177 grammar review scheduling — production release, 2026-09-29

The owner approved the policy in `docs/dab-177-grammar-review-proposal.md`. V5.1.151 applies a 3/7/14/30-day grammar review ladder, next-day independent review after a miss, due-date priority, and an adaptive daily budget capped at six within the existing 20. An optional V5 progress field tracks the interval step; existing due dates and proof history remain intact. Focused scheduling and cross-device simulation tests and the full automated suite pass. The owner confirmed the development preview on iPhone and MacBook; 428 local tests, GitHub CI and the GitHub Pages build passed. V5.1.151 is deployed at the production study origin and the signed-in Mac app loaded existing F1 progress with “Progress synced.” The owner approved live iPhone sync verification after release, and that comparison is pending. No production data rewrite, Supabase schema, authentication, or service change was made. Rollback is the V5.1.150 source and the standalone Flashcards fallback.

## UI Stage 1 — local candidate, 2026-09-30

V5.1.152 is a local Stage 1 interface candidate based on the verified V5.1.151 production `main` baseline. It adds a consistent app shell with icon navigation, a visible version, and a sync detail view that distinguishes confirmed Learning sync from Flashcards connection and save results. The outdated Settings statement that V5 never syncs automatically is corrected. Learning and Flashcard progression, proof requirements, scheduling, storage formats, Supabase schema, authentication, services, and hosting are unchanged. No merge or deployment has been made. See `docs/ui-stage-1-review.md` for checks and remaining device review.

The owner accepted the Stage 1 interface after reviewing the compact Course header, reduced Course copy, and direct Flashcard start. This is design acceptance of the local candidate; release and real-device verification remain separate steps.

## UI Stage 2 — local candidate, 2026-09-30

V5.1.154 builds on the accepted Stage 1 branch and updates Course and topic presentation. The current topic and its next action appear before the compact timeline; locked topics state the prerequisite; practice counts and proof guidance sit in expandable topic details. A follow-up correction keeps the bottom navigation visible during Learning and reserves space above it for the question controls. The existing evidence calculations, unlock rules, daily 20, proof gates, extra practice, storage, and sync paths are unchanged. The complete automated suite passes (427 tests). The owner approved proceeding to Stage 3 after the navigation correction. Phone checks remain; no merge or deployment has been made. See `docs/ui-stage-2-review.md`.

## UI Stage 3 — local candidate, 2026-09-30

V5.1.155 builds on the Stage 2 checkpoint and simplifies the Learning question shell. A finite count and topic stay at the top, the Pause action is an icon, proof rules and answer scoring details are available on demand, and full sentence teaching feedback stays visible. Word help no longer repeats its instruction. The Check answer and Continue action remains above bottom navigation. The complete automated suite passes (430 tests). The owner confirmed the Learning layout and Pause action on iPhone. Evidence calculations, daily limits, proof gates, persistence, sync, learner data, and services are unchanged. See `docs/ui-stage-3-review.md`.

## UI stages 1–3 — production release, 2026-09-30

The owner approved release after reviewing Stage 3 and confirming its Learning question, evidence disclosure, bottom navigation, and Pause action on iPhone. PR #121 passed GitHub Actions and merged as `5af7e4ef92813f43a8b935f207fd39c47287540a`. GitHub Pages serves V5.1.155; the published service worker, Learning UI helper, and shell stylesheet match the tested source. The offline cache is `dutch-v5.1.155-20260930-ui-learning`. After release, the owner confirmed the installed phone app's V5.1.155 version and sync status. No learner-data rewrite, Supabase schema, authentication, service, scheduling, or running-cost change occurred. Rollback source is V5.1.151 at `c9f4f08cc0a21d4d9b76148ebe86e0e316eee554`; the standalone Flashcards app remains available.

## DAB-181 teaching support — production release, 2026-10-01

V5.1.156 builds on the verified V5.1.155 release checkpoint. The lesson presents concise pattern notes for A1.7–A1.22 and two additional examples drawn only from that topic's practice pool. Normal practice offers an optional pattern reminder: prominent during the first eight practice answers and less prominent thereafter. Opening it records the existing assisted-answer flag, so it cannot award independent Dutch writing evidence; proof questions have no reminder. Grammar misses show a topic-specific pattern tip beside the complete model sentence and meaning. After the daily 20, Course shows a read-only recap of those 20 answers and up to three sentences worth revisiting. A teaching-coverage test maps all current A1.7–A1.21 proof sentences to a taught pattern with representative practice. Twenty-nine additive contexts fill the remaining under-20 practice pools in A1.14–A1.16, A1.18 and A1.20 and cover a missing A1.7 negation contrast. Content tests check meanings, word metadata, proof separation and format scoring. The recap adds no questions or saved fields. The daily limit, scheduling, proof rules, learner data, sync, Supabase schema, authentication, services, and costs are unchanged. The owner authorised release on 1 October. The 438 local tests and PR #124 GitHub Actions test workflow passed; PR #124 merged as `28eb4e275ef55e5ef3d06de621036152f8734c24`. GitHub Pages serves V5.1.156, and the published shell, service worker, UI modules and new content module match the tested source byte for byte. The offline cache is `dutch-v5.1.156-20260930-teaching-recap`. A separate iPhone/installed-PWA check and human Dutch-language review of the new teaching notes and contexts were not recorded. Rollback is the V5.1.155 production source at `17427f3e6b816b0007947791e9de528a1e7e6ec6`; the standalone Flashcards fallback remains available. See `docs/dab-181-teaching-review.md`.

## DAB-88 format-choice fairness — production release, 2026-10-01

V5.1.157 corrects a wrong `form` choice from Meaning to Verb form feedback. It also removes five valid `jij kunt` alternatives from `correct-sentence` distractors when `jij kan` is the model, while accepting those alternatives in older saved questions. Wrong sentence-choice options now give verb-form or word-order feedback. The daily limit, progression, proof rules and stored-field shape remain unchanged. The owner authorised deployment on 1 October. All 440 local tests and the PR #126 and post-merge GitHub Tests workflows passed. PR #126 merged as `19b38047c72a98b024030220918fbe2d45bb2ae9`; GitHub Pages deployment succeeded. Live `index.html`, `sw.js`, `exercises.js` and `scoring.js` match the release source byte for byte. The offline cache is `dutch-v5.1.157-20261001-choice-fairness`. Human Dutch and installed iPhone/PWA checks were not recorded. Rollback is the V5.1.156 source at `653284a10ea326c9f815b2f686127081eb97abcf`; the standalone Flashcards fallback remains available. See `docs/question-quality-audit.md`.

## DAB-179 failed-mastery recovery — production release, 2026-10-01

The review candidate groups missed mastery patterns by direction and error type, with a complete Dutch model sentence and English meaning. Up to three patterns feed existing daily practice; after repeated failure, Dutch production starts with a guided word-bank step if the learner chooses practice. The full 20-question next-study-day retake, 19/20 overall and 9/10 each direction, strict delayed 10/10 retention, proof novelty and daily 20 are unchanged. A focused shorter retest is not included because it cannot demonstrate the current independent standard without a new owner-approved proof rule. Recovery uses existing attempts and retry records, with no data migration or service change. The owner accepted the phone development preview and approved production release on 1 October. All 443 local tests, both PR #128 test runs, the post-merge main test run and GitHub Pages deployment passed. PR #128 merged as `96b9cfa19877ed6b23c5a247007126a1a2a8cc1f`. The live `index.html`, `sw.js`, recovery engine, learner, scheduler, app UI and Course CSS match the release source byte for byte. The offline cache is `dutch-v5.1.158-20261001-mastery-recovery`. After release, the owner confirmed the installed phone app shows V5.1.158 with progress synced. Rollback is V5.1.157 source at `b0f5b47`; keep learner history and the standalone Flashcards fallback. See `docs/dab-179-mastery-recovery-review.md`.

## DAB-169 trustworthy progress — production release, 2026-10-01

The Course journey now derives Not started, Learning, Practising, Proven, Retaining and Needs attention from existing topic progress and proof history, with a short explanation of the evidence and next step. The Course evidence view adds separate counts for vocabulary recall, grammar construction, reading, listening, writing, speaking and interaction. It classifies only recorded attempts with matching formats and support state; empty or older incomplete evidence stays unproven. A passed mastery test is stated separately from guided practice. Learning trends and the separate Flashcard report remain available. This is a read-only interpretation: no learner-history rewrite, schema, sync, scheduler, daily-session, proof, service or cost change. The owner accepted the development phone preview and approved deployment on 1 October. All 446 local tests, both PR #131 checks, the post-merge main test run and GitHub Pages deployment passed. PR #131 merged as `83f486f8142d23bfca3e2adccb3b8418f0e6a011`. Live `index.html`, `sw.js`, capability and Course progress modules, Course UI and CSS match the release source byte for byte. The offline cache is `dutch-v5.1.159-20261001-trustworthy-progress`. After release, the owner confirmed the installed phone app shows V5.1.159 with progress synced. Rollback is V5.1.158 source at `f0ceeb4`; keep learner history and the standalone Flashcards fallback. See `docs/dab-169-progress-review.md`.

## Mastery offer readiness — V5.1.160 release, 2026-10-01

An initial mastery offer now checks the documented practice minimum as well as the saved test-ready state. This guards older or inconsistent progress without changing recorded history. A saved failed mastery still permits the next-study-day full retake. Course presents an eligible test as a choice alongside continued practice. A follow-up to the owner's phone report makes test-start failures visible on the test screen and checks unseen compatible test capacity before an offer or start. The actual phone error remains unobserved. The owner approved production release on 1 October. All 450 local tests, PR #134's test job, the post-merge main test job and GitHub Pages deployment passed. PR #134 merged as `9fe0dce7f18b092ed9d76261d28397483f08318e`. Live `index.html`, `sw.js`, app UI, learner, scheduler and Course CSS match the tested release source byte for byte. The offline cache is `dutch-v5.1.160-20261001-mastery-start`. The daily limit, proof standards, saved learner data, sync, schema, authentication, services and costs are unchanged. Rollback is V5.1.159 source at `c8e65069c7bca1ac9033cc5d984e68f01fed406d`; retain learner history and the standalone Flashcards fallback. Installed-phone validation of the V5.1.160 start path remains pending. See `docs/mastery-offer-readiness-review.md`.

## F1 proof-capacity incident — investigation, 2026-10-01

The owner confirmed V5.1.160 on the phone and saw the insufficient-unseen-test-sentences warning in normal F1 Learning. A read-only production progress export confirms that all 110 distinct F1 proof sentences were shown across five mastery tests (four failed, one passed) and one failed retention test; all have matching scored attempts. No V4 migration or incorrect seen flag explains the block. After the failed retention test, current policy requires another full 20-question mastery test, but no unseen F1 sentences remain. Practice cannot refill the proof pool; the current warning copy is misleading. Fifty new unseen questions would support one more failed mastery attempt, a passing mastery attempt and later retention, but the available simple combinations include verbs this learner has not practised; adding them directly to proof would be unfair. DAB-184 tracks the recovery decision and safeguards. See `docs/f1-proof-capacity-investigation.md`. Production data and runtime are unchanged by this investigation.

The owner approved a DAB-184 recovery path that keeps the existing proof thresholds and daily 20. Eight practice contexts introduce **nu** and 152 new F1 written-proof contexts use existing subject-and-verb forms with that word; learner-specific completed practice gates their eligibility. The old 110 proof questions and their exposure history remain unchanged. An exhausted learner first receives a recovery practice context and may then start a full test on the next study day. See `docs/f1-proof-capacity-investigation.md` for the diagnosis and the V5.1.161 section below for release evidence.

## DAB-184 F1 proof recovery — V5.1.161 release, 2026-10-02

The owner approved release of PR #137 after confirming a new **nu** practice sentence on the phone test build. It adds eight practice introductions and 152 distinct written-proof sentences; the new proof wording requires completed practice, while prior F1 proof eligibility and saved exposure history remain intact. The 20/day limit, 20-question mastery, 10-question delayed retention, 19/20 mastery threshold with 9/10 each direction, and strict 10/10 retention are unchanged. The misleading exhausted-capacity message now says practice cannot restore already-used test questions. A synthetic end-to-end regression uses 90 distinct test sentences through repeated failure, pass, and retention; a read-only check of the owner's export found an eligible recovery introduction. No learner-data rewrite, schema, auth, sync, service, or running-cost change was made. All 452 local tests, both PR checks, the post-merge main test run, and GitHub Pages deployment passed. PR #137 merged as `d3f722933b9062c27d13bf3f846335d5d52f9911`. Live `index.html`, `sw.js`, recovery content, registry, learner, and vocabulary gate match the merged source byte for byte. The offline cache is `dutch-v5.1.161-20261002-f1-proof-recovery`. On 3 October the owner confirmed that an F1 mastery test was offered and completed on the installed phone. Retention follows the normal later proof and was not part of this confirmation. Rollback is V5.1.160 source at `847ca2fc30df53ef2795a64a74fdf542731c38b5`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-184-f1-proof-recovery-review.md`.

## DAB-178 first-mastery writing readiness — V5.1.162 release, 2026-10-02

The owner approved the first-mastery readiness rule and accepted the phone development sandbox before authorising production deployment on 2 October. PR #139 applies a 14-day, latest-12 unaided typed evidence window, ten-answer minimum, two study days with at least two answers each, and 80% grammar threshold after the existing 40-answer practice floor. Older incomplete evidence does not open a first mastery test; prior mastery history preserves the existing retake path. Course and Learning explain unmet evidence, and sync mapping preserves unknown help metadata. The 20/day limit, proof and retention thresholds, saved learner history, schema, authentication and services are unchanged. All 460 implementation tests passed before release preparation. The offline cache is `dutch-v5.1.162-20261002-typed-readiness`. Rollback is the V5.1.161 main source at `62327e7`; preserve learner history and the standalone Flashcards fallback. Final CI, Pages and installed-phone checks are recorded separately after release. See `docs/dab-178-typed-readiness-proposal.md`.

## DAB-178 test timing clarity — V5.1.163 release, 2026-10-02

After confirming V5.1.162 and synced progress on the phone, the owner reported that the topic screen still obscured when mastery or retention could next be taken. This UI follow-up makes both test timelines explicit above the practice action, distinguishes an earliest date from a conditional or unavailable date, and removes an inert disabled test button. The owner accepted the revised phone development view and separately approved release on 2 October. PR #140 merged as `e5777df72a3a67b58d08b685cc6939a82656e87a`. The main test run and GitHub Pages deployment passed, live files matched the merged source, and the owner confirmed installed-phone V5.1.163 with progress synced. Eligibility, daily limits, scoring, proof content, saved data, sync and services did not change. The offline cache is `dutch-v5.1.163-20261002-test-timing`. Rollback is V5.1.162 main source at `28b8268ee6bf2380aadd6c04944a048b263dc358`; preserve learner history and the standalone Flashcards fallback.

## DAB-180 retention-wait study path — V5.1.164 release, 2026-10-02

The owner approved opening the next topic's lesson and normal practice after a mastery pass, before the previous topic's delayed retention proof. The owner then confirmed the phone development sandbox worked well and authorised production release on 2 October. The change keeps the three-calendar-day delay, 20-question daily session, 10-question due retention proof, and separate retained state. A due retention proof takes priority; the successor's own mastery proof waits for its prerequisite to pass retention. If retention fails, the predecessor returns to recovery and already recorded successor practice is preserved but paused. Older retained topics remain eligible for normal maintenance. The route is derived from existing progress fields, so it requires no schema or learner-history rewrite. All 473 implementation tests passed before release preparation. The offline cache is `dutch-v5.1.164-20261002-retention-wait`. Rollback is V5.1.163 main source at `e5777df72a3a67b58d08b685cc6939a82656e87a`; preserve learner history and the standalone Flashcards fallback. Final CI, Pages and installed-phone checks are recorded separately after release. See `docs/dab-180-retention-wait-proposal.md`.

## DAB-170 sentence discrimination — V5.1.165 release, 2026-10-03

The owner authorised production release on 3 October. On a taught topic, optional Practice plays a hidden Dutch sentence and asks which of three written practice lines it was. The round has at most five questions and keeps its result in memory. A heard answer is a listening diagnostic for that session only. If audio is unclear or unavailable, the sentence is shown and the learner chooses its English meaning; that answer is recognition, not listening. The daily 20, learner history, mastery, retention, Flashcards, sync, schema, authentication, services, and running cost are unchanged. All 483 local tests and the PR #142 test checks passed before release. On the installed phone, Play produced a faint hiss and no words. The offline cache is `dutch-v5.1.165-20261003-listen-discriminate`. Rollback is the V5.1.164 main source at `060e4442dbffa6fe53f63766e798a50d18668e65`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-170-sentence-discrimination.md`.

## Listen playback — V5.1.166 correction, 2026-10-03

The installed phone could hear a faint hiss and no Dutch words. That hiss was a near-silent unlock clip; the downloaded sentence started too late for the phone to treat it as part of the tap. V5.1.166 plays the prepared sentence itself when Listen is tapped, in the optional listening round and in the normal daily listening question. If the clip still cannot start, the screen says so instead of staying quiet. The speech service, daily 20, learner history, schema, authentication, and running cost are unchanged. On 3 October the owner finished the optional round on the installed phone at V5.1.166: 5 of 5 heard answers matched, every answer completed from audio, and the sentence stayed hidden. The offline cache is `dutch-v5.1.166-20261003-listen-words`. Rollback is the V5.1.165 main source at `a3f4efb32285cb2357061e0ac63af2580fcad895`; preserve learner history and the standalone Flashcards fallback.

## DAB-87 A1 checkpoint — V5.1.167 release, 2026-10-03

The owner asked for this slice on the live app. The integrated checkpoint is not a study topic. Course explains that it stays closed until requests, connecting ideas, and daily-life consolidation are in the course and every earlier topic is retained. Passing it will be Zin’s record of retained A1 capability, not an official certificate. There is no single score, no new proof, and no change to the daily 20, scheduler, or saved progress. All 489 local tests passed before release preparation. The offline cache is `dutch-v5.1.167-20261003-a1-checkpoint`. Rollback is the V5.1.166 main source at `6d6fbc1ce42b6afbf259164c83ce18d2ed23f3d2`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-87-a1-checkpoint.md`.

## DAB-86 requests and service Dutch — V5.1.168 release, 2026-10-03

The owner asked for this slice on the live app. A1.23 is a course topic: polite requests, ordering, prices, help and repetition, with a lesson, guided practice and an unseen written proof pool. A1.24, A1.25 and the A1.26 checkpoint are still not study topics. The checkpoint stays closed and names only the topics that are still missing. Typed sentence work does not award speaking or interaction evidence. All 494 local tests passed before release preparation. The offline cache is `dutch-v5.1.168-20261003-a1-requests`. Rollback is the V5.1.167 main source at `e451892640dedd3b5254057bcb612d8ed24f4c37`; preserve learner history and the standalone Flashcards fallback. On 4 October 2026 the owner confirmed the installed-phone check of A1.23 and a native-speaker pass of its Dutch. This confirmation does not include a mastery or retention score. See `docs/dab-86-requests-service.md`.

## DAB-86 connecting ideas and daily life — V5.1.169 release, 2026-10-04

The owner asked for A1.24 and A1.25 on the live app together. A1.24 joins short ideas with en, maar, of and want, and sequences them with eerst, daarna and dan. A1.25 mixes home, family, work, food, transport, appointments and free time. An appointment is een afspraak. The A1.26 checkpoint is still not a study topic. It stays closed because earlier topics still need their delayed retention check, and the unseen written check is not in the course. Typed sentence work does not award speaking or interaction evidence. All 502 local tests passed before release preparation. The offline cache is `dutch-v5.1.169-20261004-a1-daily`. Rollback is the V5.1.168 main source at `9eab0c9aab8308dd361fa02b7e61e55902a5e87b`; preserve learner history and the standalone Flashcards fallback. On 4 October 2026 the owner confirmed the installed-phone checks of A1.24 and A1.25, a native-speaker pass of the new Dutch in those lessons, and that V5.1.169 is the live app. This confirmation does not include a mastery or retention score. See `docs/dab-86-connecting-ideas.md` and `docs/dab-86-daily-life.md`.

## DAB-171 simple problem — V5.1.170 release, 2026-10-04

The owner asked for this slice on the live app. S1 Explain a simple problem follows A1.25. It teaches reusable chunks for one situation: say you do not understand, that you or a train or bus are late, or that a phone or bicycle does not work, then ask for help with ik heb hulp nodig. A second idea can join with en, maar or want. It has a lesson, guided practice and an unseen written proof pool. Typed sentence work does not award speaking or interaction evidence. The daily 20, scheduler, learner history, schema, authentication and services are unchanged. A1.26 stays closed. All 506 local tests passed before release. The offline cache is `dutch-v5.1.170-20261004-a1-problem`. Rollback is the V5.1.169 main source at `ffdddde1b1e2993390acbf81857dd68f7a9a8e75`; preserve learner history and the standalone Flashcards fallback. On 4 October 2026 the owner confirmed the S1 Dutch is correct and confirmed an installed-phone check of the S1 lesson. This confirmation does not include a mastery or retention score. See `docs/dab-171-simple-problem.md`.

## DAB-171 introductions — V5.1.171 release, 2026-10-04

The owner asked for this slice on the live app. S2 Introduce yourself follows S1. It teaches reusable chunks for one situation: say your name with ik heet, ask politely with hoe heet u, say where you come from with ik kom uit, and say where you live with ik woon in. A second idea can join with en. It has a lesson, guided practice and an unseen written proof pool. Typed sentence work does not award speaking or interaction evidence. The daily 20, scheduler, learner history, schema, authentication and services are unchanged. A1.26 stays closed. All 510 local tests passed before release. The offline cache is `dutch-v5.1.171-20261004-a1-introductions`. Rollback is the V5.1.170 main source at `b518489728c11f32b5883e4bd5183b7747d00196`; preserve learner history and the standalone Flashcards fallback. On 4 October 2026 the owner confirmed a native-speaker pass of the S2 Dutch and confirmed an installed-phone check of this lesson. This confirmation does not include a mastery or retention score. See `docs/dab-171-introductions.md`.

## Agreed development direction — 2026-09-23

The owner has approved evolving Zin incrementally into the primary method for learning conversational Dutch.

This is an expansion of the proven live course, not a rewrite. Work proceeds on three coordinated tracks:

1. conversational capability;
2. question-format quality and fairness;
3. evidence-based progress visualisation.

The delivery order is:

1. baseline, feature flags, question catalogue, and evidence model;
2. question-format consolidation and teaching-quality audit;
3. course journey, capability profile, and retention/activity reporting;
4. deeper listening;
5. conversational chunks and real-life scenarios;
6. assessed spoken answers;
7. controlled dialogues;
8. broader, less predictable listening and conversation.

A1.22 through A1.25 are in the live course, and S1, S2 and S3 are conversational chunks on the live course. A1.26 remains required course work, and curriculum expansion should align with the new communicative/scenario model rather than continuing as grammar coverage alone.

## DAB-189 plans — V5.1.172 release, 2026-10-04

The owner asked for this slice on the live app. S3 Arrange a simple plan follows S2. It teaches reusable chunks for one situation: name an appointment with ik heb een afspraak, say the time with om, and say you are coming with ik kom om. A second idea can join with en. It has a lesson, guided practice and an unseen written proof pool. Typed sentence work does not award speaking or interaction evidence. The daily 20, scheduler, learner history, schema, authentication and services are unchanged. A1.26 stays closed. All 514 local tests passed before release. The offline cache is `dutch-v5.1.172-20261004-a1-plans`. Rollback is the V5.1.171 main source at `d1c0319ce8c662849942da2c6930fc22b0037bb5`; preserve learner history and the standalone Flashcards fallback. On 4 October 2026 the owner confirmed a native-speaker pass of the S3 Dutch and confirmed an installed-phone check of this lesson. This confirmation does not include a mastery or retention score. See `docs/dab-189-plans.md`.

## DAB-190 course outcomes — V5.1.173 release, 2026-10-04

The owner asked for this slice on the live app and accepted the wording on 4 October 2026. The course path and topic page state what A1.22 through A1.25, S1, S2 and S3 let the learner do. This is presentation only. No new sentences and no new topic. Unlock rules, the daily 20, mastery, retention, learner history, schema, authentication and services are unchanged. A1.26 stays closed. All 516 local tests passed before release. The offline cache is `dutch-v5.1.173-20261004-course-outcomes`. Rollback is the V5.1.172 main source at `2ff6d9491313b50c3fa4effc4a2c36db00e93005`; preserve learner history and the standalone Flashcards fallback. On 8 October the owner confirmed that the installed-iPhone Course path works correctly: the outcome descriptions remain readable, topic controls work and bottom navigation stays reachable. See `docs/dab-190-outcomes.md`.

## DAB-191 assessed speaking — V5.1.174 release, 2026-10-05

The owner asked for this slice on the live app on 5 October 2026, after accepting the wording and setting the transcription spend limit at £5 per month. A taught topic offers an optional Practice activity: read an English sentence and say the Dutch. The comparison is about the words, not pronunciation. A spoken miss can be tried once more. Typing, or a recording that cannot be transcribed, is writing practice and is not speaking evidence. The activity does not use today’s 20 and does not change Course, mastery, retention, or saved history. Mastery and retention stay written. The daily skippable spoken question is unchanged. All 528 local tests passed before release. The offline cache is `dutch-v5.1.174-20261005-speaking-practice`. Rollback of the app is the V5.1.173 main source at `c80515ebf20585e153ab7b752d5b224820a4852a`; preserve learner history and the standalone Flashcards fallback.

On 5 October the production budget migration was applied and the authenticated `speaking-transcription` function was deployed and enabled. Each attempt reserves £0.02 before OpenAI under the hard £5 monthly cap. The function specifies Dutch and uses a neutral Dutch cue for beginner speech without including the expected answer. No provider key reaches the browser. `listen-tts` is unchanged. Three live checks succeeded and reserved £0.06. The owner confirmed the real MacBook recording path and, on 6 October, confirmed recording, transcription and answer feedback in the installed iPhone app. DAB-191 is accepted at Practice level. Any later Trial promotion remains a separate decision. DAB-172 stays open. See `docs/dab-191-speaking-practice.md`.

On 9 October the owner approved the bounded DAB-192 / GitHub issue #183 later-review policy. V5.1.186 can return at most one spoken miss or near miss once at the end of the same five-prompt Practice round, only when at least one different prompt can intervene. The review uses a fresh recording, reports recovery separately, and ends after that attempt. It remains in memory, does not change the daily 20 or saved evidence, and may reserve one additional transcription attempt under the existing cap. A final-prompt miss does not create filler work. Trial promotion, persistence, scheduling and broader conversation are not included. The focused speaking suite passed 11/11 and the full suite passed 600/600 before release; main-branch tests and the GitHub Pages deployment also passed. To avoid unnecessary paid transcription during review, the owner completed a standalone no-cost simulation of the later-review interaction and phone layout on Mac and real iPhone and confirmed that it worked well. The simulation exercised both recovery and finite completion without microphone, provider call or budget reservation. Recording and transcription were not repeated because that unchanged path had already been accepted on both devices for V5.1.174. DAB-192 is Done; refreshing the installed PWA and completing one finite production later-review round remains the post-release confirmation.

## DAB-185 missing heard word — V5.1.175 release, 2026-10-05

On 5 October the owner asked for the distractor fix and then for release, merge and deployment. On a taught topic, optional Practice plays a hidden Dutch sentence. Once the audio starts, the sentence appears with its finite verb replaced by a gap, and the learner chooses the heard word from three options. The two wrong options are verbs the topic already uses in the same sentence context, in the form that agrees with this subject. Every option is therefore a sensible, grammatical sentence, and only the audio decides. Forms of the heard verb are never options. The round has at most five questions and keeps its result in memory. If audio is unclear or unavailable, the gapped sentence and its English meaning are shown; that answer is recognition, not listening. Six topics offer the round: F1, F2, F3, F6, A1.4 and A1.5. The other topics need practice sentences that use different verbs in the same context. The daily 20, learner history, mastery, retention, Flashcards, sync, schema, authentication, services and running cost are unchanged. A headless phone-width run covered the hidden start, both audio-failure paths, the summary and leaving the round. On 5 October, after deployment, the owner confirmed that the round works on the installed iPhone app. A MacBook check has not been reported. The offline cache is `dutch-v5.1.175-20261005-missing-word`. Rollback is the V5.1.174 main source at `79280f2`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-185-missing-word.md`.

## DAB-186 short dictation — V5.1.176 release, 2026-10-05

On 5 October the owner asked for release, merge and deployment. On a taught topic, optional Practice plays a short hidden Dutch practice sentence of 2 to 6 words. The text box opens once the audio starts, and the learner types what they heard. Capital letters and punctuation are ignored. A one-letter slip in a longer word counts as a spelling slip, not a missed word. Feedback marks each word as heard, misspelled or not heard. The answer is listening plus writing and never speaking evidence. The round has at most five questions and keeps its result in memory. If the audio is unclear or unavailable, the sentence is shown and the learner chooses its English meaning; that answer is recognition. Every topic offers the round.

The branch also makes the development-copy and device-voice speech paths report when audio starts, as the live path already did. Without this, missing-word choices never appeared on a Mac preview. The live-site playback path is unchanged.

The daily 20, learner history, mastery, retention, Flashcards, sync, schema, authentication, services and running cost are unchanged. All 552 local tests pass. A headless phone-width run with simulated playback covered typing, marking, both audio-failure paths, the summary and leaving, with no change to saved learner state. No phone check had been done at release. Later on 5 October the owner confirmed that the round works on the installed iPhone app. A MacBook check has not been reported. The offline cache is `dutch-v5.1.176-20261005-dictation`. Rollback is the V5.1.175 main source at `f67c0d5`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-186-dictation.md`.

## DAB-187 two-line exchange — V5.1.177 release, 2026-10-05

On 5 October the owner asked for release, merge and deployment, before a separate check of the Dutch was reported. The owner chose a small written set of exchanges, with the learner choosing the meaning of both turns. On A1.2, A1.8, A1.14, A1.23, A1.24, S1, S2 and S3, optional Practice plays a short question and its reply as one clip. Three English meanings appear once the audio starts. One wrong option changes a detail of the question and the other a detail of the reply. The 35 exchanges live in `src/content/listening-exchanges.js`, outside the course sentence bank. Tests check that every word is already practised by that topic or an earlier one, and that no line is an unseen test sentence. The answer is a session-only listening diagnostic and never interaction or speaking evidence. If the audio is unclear or unavailable, both turns are shown and the answer is recognition.

The daily 20, learner history, mastery, retention, proof pools, Flashcards, sync, schema, authentication, services and running cost are unchanged. All 564 release tests pass, and the focused exchange suite still passes 12 of 12 on V5.1.182. A headless phone-width run with simulated playback covered the hidden start, answering, both audio-failure paths, the summary and leaving, with no change to saved learner state. On 8 October the owner completed the installed-iPhone A1.2 developer-sandbox round and confirmed the Dutch/audio, delayed choices, mobile layout, Check answer placement and finite completion all worked correctly without advancing real F2 progress. The offline cache is `dutch-v5.1.177-20261005-exchange`. Rollback is the V5.1.176 main source at `9adaf8f`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-187-exchange.md`.

## DAB-188 slower replay — V5.1.178 release, 2026-10-05

On 5 October the owner asked for release, merge and deployment. The owner chose to start with a slower speed only, entirely in the app, on the Practice listening rounds already confirmed on the installed iPhone app: sentence discrimination, missing heard word and short dictation. Each gets a Play slower link, and Hear it slower after Check answer. It replays the same Dutch clip at 0.8 speed, with pitch kept on the audio-element paths. An answer given after a slower replay is recorded as supported, not independent, listening, and the summary counts these answers. The second voice is a separate later step. It needs an approved change to the protected `listen-tts` function, its spend, and deploy access. The two-line exchange joins once DAB-187 is accepted.

The daily 20 and its listening question, learner history, mastery, retention, Flashcards, sync, schema, authentication, services and running cost are unchanged. All 568 local tests pass. A headless phone-width run with simulated playback confirmed 0.8 speed with pitch kept, a return to normal speed, and the Heard slower badge in all three rounds. No phone check had been done at release. Later on 5 October the owner confirmed that the slower replay works on the installed iPhone app. A MacBook check has not been reported. The offline cache is `dutch-v5.1.178-20261005-slower`. Rollback is the V5.1.177 main source at `4d2b006`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-188-slower-speed.md`.

## DAB-182 cross-device completion — V5.1.181 release, 2026-10-06

The owner completed a workload-reduced Flashcard batch on the phone after 47 reviews produced an allowance of three new cards. The Mac saw the three shared introductions and no remaining reviews, but incorrectly recalculated the allowance from the now-empty review queue and offered two more new cards. V5.1.181 reconstructs the opening workload from distinct shared review-card ids, excluding retry ratings and new-card history, before inferring completion on another device. When completion is detected, the dashboard, allowance explanation and header all change to done.

The hard five-card ceiling, workload reduction, Course priority share, ratings, scheduling and stored records are unchanged. No learner data, Supabase schema, authentication, service or cost change is required. The exact 47-review, five-retry, three-new-card case has regression coverage; all 582 local tests pass. The offline cache is `dutch-v5.1.181-20261006-flashcard-completion`. Rollback is the V5.1.180 main source at `7ae470f`; preserve learner history and the standalone Flashcards fallback. On 7 October the owner confirmed the post-deployment Mac cross-device completion check was successful.

## DAB-173 controlled dialogue — V5.1.182 release, 2026-10-08

The owner authorised production release on 8 October. The first bounded controlled-dialogue slice is available after S1 teaching. The partner asks **Wat is het probleem?** in a phone-problem situation. The learner types one of several already-taught appropriate replies, with optional replay, clarification and partial phrase support. One unsuitable reply opens one repair attempt; the next answer ends the finite exchange. The result is a session-only interaction diagnostic and never enters saved progress.

The release does not use the daily 20, alter Course/mastery/retention, write learner history, or change Supabase, authentication, services or cost. All 592 automated tests pass. A 390 × 844 development-sandbox check completed the unsuitable reply, visible repair guidance, suitable repair and finite summary path with the action reachable. The owner then completed the Mac development-sandbox checks for an independent valid reply, a phrase-supported reply, and an unsuitable reply followed by successful repair; the action remained reachable after support and audio-error messages. An initial fixed-action correction covered the reply field on real iPhone Safari, so the release keeps the field and action in document order and scrolls the dialogue above the bottom navigation. The owner confirmed that corrected iPhone layout works well and that Repeat plays the Dutch prompt successfully through the server-side audio path. Required Mac and real-iPhone validation is complete without advancing the owner's real F2 course progress. The offline cache is `dutch-v5.1.182-20261008-controlled-dialogue`. Rollback is the immediate release switch or the V5.1.181 source at `82f5d35`; preserve learner history and the standalone Flashcards fallback. See `docs/dab-173-controlled-dialogue.md`.

## Full-colour navigation — V5.1.183 release, 2026-10-09

The owner approved the development preview and authorised production release. Course, Flashcards, Progress and Settings now use four distinct full-colour inline vector icons, with a matching soft tile for the selected section. Their labels, navigation behaviour and touch targets are unchanged.

This is a presentation-only shell change. It does not alter the daily 20, Course, mastery, retention, Flashcards, learner history, Supabase, authentication, services or running cost. All 593 automated tests pass, including focused coverage for the four accessible navigation destinations and their release assets. The offline cache is `dutch-v5.1.183-20261009-colour-navigation`. Rollback is the V5.1.182 main source at `1031e96`; preserve learner history and the standalone Flashcards fallback.

## Direct Course actions — V5.1.184 release, 2026-10-09

The owner approved the development preview and authorised production deployment. Each available Course stage now separates **Stage info** from **Start learning** or **Continue learning**, so normal Learning can begin directly from the Course path while the stage explanation remains available on demand. The redundant current-topic banner is removed. Stage information uses a compact inline control with a 44 × 44 touch target, which substantially shortens locked stage cards on mobile. Test-ready stages retain the existing choice and readiness warning, and a completed daily session still shows its finished state without offering another normal-session start.

This is a presentation and navigation change only. The existing lesson-first route, vocabulary briefing, daily 20, proof gates, mastery, retention, Flashcards, learner history, Supabase, authentication, services and running cost are unchanged. All 594 automated tests pass. Browser validation covered the direct start action, compact course path, stage-detail navigation and removal of the duplicate banner. A post-release installed-iPhone confirmation remains to be recorded. The offline cache is `dutch-v5.1.184-20261009-direct-course-actions`. Rollback is the V5.1.183 main source at `988bc8f`; preserve learner history and the standalone Flashcards fallback.

## Active milestone

### Conversational Dutch, remaining steps — 8 October 2026

The live app is Zin V5.1.186. Trustworthy progress, the question-format contracts, the first daily listening and speaking beats, and the first optional bounded interaction Practice are in the course.

The planned listening-depth steps are accepted at optional Practice level: hidden-text meaning selection, sentence discrimination, missing heard word, short dictation, two-line exchange comprehension and slower replay. The owner confirmed sentence discrimination, missing heard word, short dictation and slower replay on the installed iPhone app. On 8 October the owner completed the two-line exchange in an A1.2 developer sandbox on the installed iPhone and confirmed its Dutch/audio, delayed choices, mobile layout, reachable action and finite completion. DAB-170 is complete at Practice level. A second voice and slower replay on the exchange remain possible later additions, not acceptance blockers; either would require a separately approved protected-service or bounded client change.

Directions, requests, connecting ideas, daily life, a simple problem, introductions, and arranging a simple plan are live. On 4 October 2026 the owner confirmed the installed-phone checks of the S1, S2 and S3 lessons, and a native-speaker pass of the S3 Dutch. The S1 and S2 Dutch was already accepted. These confirmations do not include a mastery or retention score. DAB-190, the course outcome map, is on the live app as V5.1.173. The owner accepted the wording on 4 October and confirmed the installed-iPhone Course path works correctly on 8 October. DAB-171 stays open for the remaining scenario objectives.

The owner asked for the first optional speaking Practice loop on the live app on 5 October 2026. It is V5.1.174. Production transcription is enabled behind authenticated server-side access, with a £0.02 reservation per attempt and a hard £5 monthly cap. A Dutch-language cue helps recognise beginner speech without exposing the expected answer. The owner confirmed real recording, transcription and feedback on MacBook and the installed iPhone app. The activity does not use today’s 20, and mastery and retention stay written. DAB-191 is accepted at Practice level; a later Trial promotion would require a separate decision. DAB-172 stays open for the wider spoken-answer roadmap. DAB-173 controlled dialogue is accepted at Practice level in V5.1.182. DAB-174 broader conversation stays later and must satisfy its remaining entry criteria before implementation. A1.26 stays closed under DAB-87 until earlier topics are retained and the unseen written check is in the course. DAB-182 is approved and on the live app as V5.1.179, with the dashboard line always shown (including 0 ready) from V5.1.180; the owner asked for release before the device and live-collection check, which is outstanding. Taught course headwords become eligible on the next study day. They are matched to their linked card or to the one card with the same Dutch, and they take up to 3 of the existing five daily new cards. Nothing is created or stored. The offline cache is `dutch-v5.1.179-20261005-course-flashcards`. Rollback is the switch `COURSE_INTAKE_ENABLED` or the V5.1.178 main source at `2f8b053`; the standalone Flashcards app is unchanged. See `docs/dab-182-flashcard-intake-proposal.md`.

### Question quality and teaching audit — completed

DAB-168 established the format catalogue, capability evidence vocabulary, reversible release controls, and first optional listening Practice slice. DAB-88 audited whether the live course teaches and tests fairly before further conversational expansion.

The source-backed findings are recorded in `docs/question-quality-audit.md`. The first implementation slice now combines proof-pool safety with the owner-approved 19/20 mastery rule: mastery requires at least 9/10 in each direction, a single missed item creates targeted follow-up, A1.7–A1.12 have sufficient unseen proof for one failure plus retry and retention, and retention remains strict at 10/10. The proof-safety and mastery-fairness slice is now in the production source; phone acceptance remains to be checked.

The completed conversational-foundations milestone established the structure needed to add conversational learning safely.

Required outcomes:

- catalogue every current question format and the evidence it records;
- define the shared format contract for teaching, support, feedback, scoring, fallback, persistence, and mobile presentation;
- distinguish independent, supported, and revealed success;
- define the capability evidence model;
- define Course Journey, Capability Profile, and Retention/Activity progress views;
- introduce a reversible Experimental → Practice → Trial → Core promotion mechanism;
- preserve daily-session, Flashcard, Supabase, PWA, and production-recovery behaviour;
- select and deliver one bounded first vertical slice: hidden-text listening with meaning selection in optional Practice.

Implementation started in DAB-168. The source-backed catalogue is in `docs/question-format-catalogue.md`; `src/engine/question-formats.js` provides the read-only, backward-compatible contract registry and automated coverage check. `src/engine/format-release.js` adds isolated context gating, a kill switch, sequential owner-approved promotion, and immediate rollback. The first optional Practice slice uses these foundations for five hidden-text listening questions with session-only diagnostics and a visible-text fallback. It remains separate from scheduling, permanent learner evidence, mastery, retention, Flashcards, and the daily 20.

This milestone changes documentation and planning first. Application work begins only through scoped issues/PRs.

## Roadmap and release gates

### Phase 0 — Baseline and safeguards

- Inventory formats, evidence writes, help paths, and failure behaviour.
- Confirm current production baseline and open work before implementation.
- Add feature flags or isolated test routes.
- Strengthen regressions for the 20-question close, teaching-first flow, five-new-card ceiling, completion persistence, and safe resume.
- Confirm optional-service failure cannot block normal study.

**Gate:** an experimental format can be enabled, disabled, and rolled back without changing production learning history or preventing a daily session.

### Phase 1 — Question quality

- Standardise prompt, answer, help, Check Answer, and feedback positions.
- Formalise teaching vs assessment and independent vs supported evidence.
- Keep capitalization scoring fair.
- Prevent spelling from blocking concept/grammar progression.
- Use a 19/20 grammar pass threshold for mastery, with at least 9/10 correct in each direction. A missed item creates targeted follow-up rather than being silently ignored. Retention remains a separate, stricter 10/10 check.
- Finish the teaching-quality audit.
- Add ambiguity and natural-Dutch review to content acceptance.

**Gate:** existing question families have documented contracts, regression coverage, and owner acceptance on phone-sized layouts.

### Phase 2 — Progress foundation

- Preserve Course as home.
- Show course position and topic states: Not started, Learning, Practising, Proven, Retaining, Needs attention.
- Add a capability profile across Vocabulary/Recall, Grammar/Construction, Reading, Listening, Writing/Production, Speaking, and Interaction.
- Keep retention/activity and Flashcard reporting distinct.
- Explain what evidence changes a state.
- Do not award listening from visible-text playback, speaking from typed fallback, or interaction from isolated questions.

**Gate:** the owner understands and trusts why progress changed and no single percentage implies balanced conversational ability.

### Phase 3 — Listening depth

Progress through:

1. known-sentence playback;
2. hidden-text meaning selection;
3. sentence discrimination;
4. missing heard word;
5. short dictation;
6. two-line exchange comprehension;
7. controlled voice and speed variation.

**Gate:** listening is measured independently from reading, service failure falls back safely, and iPhone/PWA behaviour is validated.

### Phase 4 — Chunks and scenarios

- Schedule reusable conversational chunks as complete learning objects.
- Add communicative objectives such as introductions, family/home, ordering, plans, directions, and simple problems.
- Map grammar topics to situations in which the learner can use them.
- Reuse known vocabulary while varying phrasing.

**Gate:** each completed block supports at least one genuine real-life outcome.

### Phase 5 — Assessed speech

- Implement prompt → spoken response → transcription → focused feedback → retry → later review.
- Prioritise intelligibility and retrieval over native-accent imitation.
- Keep typed fallback, but do not award speaking evidence for it.
- Keep credentials server-side and apply authentication and spend quotas.

**Gate:** reliable on iPhone and MacBook; speech failure never blocks daily completion.

### Phase 6 — Controlled dialogue

- Add bounded two-to-four-turn exchanges.
- Allow several correct responses and optional phrase support.
- Include repeat/clarify/repair controls.
- Provide consolidated feedback after the exchange where practical.
- Start in optional Practice before limited daily Trial use.

**Gate:** common A1 exchanges can be completed without memorising one exact response.

### Phase 7 — Broader conversation

- Add phrasing variation, unfamiliar combinations of known language, longer audio, freer answers, idiomatic feedback, and conversational repair.
- Treat open-ended conversation as optional extra study unless explicitly approved for a bounded daily role.
- Consider realtime architecture only after a separate decision and production-safety review.

**Gate:** evidence shows earlier controlled formats are dependable and affordable.

## Question-format delivery standard

Every question implementation or substantial revision must specify:

- learning capability and stage;
- teaching/practice/proof role;
- answer and ambiguity rules;
- help and evidence consequences;
- success, near-miss, and failure feedback;
- repeated-failure behaviour;
- offline/service-failure fallback;
- mobile layout;
- persistence/resume behaviour;
- automated and manual tests.

New formats move through:

| Level | Availability | Progress effect |
| --- | --- | --- |
| Experimental | Isolated developer/test route | None |
| Practice | Optional learner-facing activity | Diagnostic only |
| Trial | Small controlled daily share | Limited evidence |
| Core | Normal adaptive session | Full relevant evidence |

Promotion requires owner acceptance and evidence that production study remains dependable.

## Progress implementation rules

Maintain separate models for:

- **Course journey** — location and next objective;
- **Capability profile** — what can be demonstrated;
- **Retention/activity** — whether learning is sticking and study is occurring.

Evidence must be capability-specific. Help usage must remain visible to the evidence engine even when internal status is hidden from the learner during a question.

Do not add gamified substitutes for progress.

## Architecture and data boundaries

The project remains a lightweight web/PWA application with Supabase-backed persistence. Changing the provider, model strategy, application architecture, hosting platform, Supabase role, authentication design, scheduler, daily-completion contract, or reporting model requires explicit owner approval.

Do not alter Supabase tables, schema, policies, migrations, functions, authentication settings, or production data as an incidental part of a UI or exercise change. Prefer additive/backwards-compatible work and establish rollback before high-impact changes.

Never commit API keys, secrets, service-role keys, passwords, or private credentials.

## Agent/Cursor workflow

Before editing:

1. Read `AGENTS.md`, `DESIGN.md`, this file, the relevant Linear/GitHub issue, implementation, tests, and `git status`.
2. Confirm the production baseline and create a focused branch/checkpoint.
3. State the bounded objective and expected files.
4. Identify application, data, deployment, cost, mobile, and rollback impact.

During implementation:

- keep one coherent scope;
- preserve unrelated behaviour;
- avoid opportunistic refactors;
- add focused regression coverage;
- do not silently promote Experimental or Practice work into the daily Core session.

Before handoff:

1. review the exact diff;
2. run focused tests and `npm test` for behaviour changes;
3. run whitespace/link validation for documentation-only work;
4. report files, tests, data/deployment impact, costs, risks, and manual checks;
5. leave a recoverable branch;
6. do not merge, deploy, mutate production data, or remove a fallback unless explicitly authorised.

## Testing requirements

Protect regression coverage for:

- teaching before assessment;
- exactly 20 normal Learning questions;
- finite 20-question mastery and 10-question retention proofs;
- hard adjustable new-card ceiling, currently 5;
- no normal-session refill after completion;
- Flashcard batch scheduling and retention reporting;
- safe local/remote learner-state recovery;
- gradual English-to-Dutch production;
- capitalization tolerance where appropriate;
- separate spelling and concept evidence;
- hold-to-show assistance;
- listening/speaking substitution and failure fallback;
- one-screen mobile layout and pinned action;
- PWA cache/update behaviour when relevant.

Use real-device testing for iPhone audio, microphone, recognition, installed-PWA cache, layout, and cross-device synchronisation.

## Release discipline

A change is complete only when the relevant acceptance criteria, automated tests, manual/device checks, learner-data protection, rollback, documentation, and issue/PR updates are complete.

Production study must remain available. A feature being technically mergeable does not make it ready for Core use or deployment.

## Immediate next work

1. Complete the question-format catalogue and evidence map.
2. Convert the open teaching-quality audit into format-specific acceptance work.
3. Specify the three-part progress model against existing learner data.
4. Implement the feature-promotion mechanism.
5. Build hidden-text listening with meaning selection as the first optional Practice vertical slice.
6. Continue A1.22 content in a way that supports communicative/scenario objectives.
7. Keep the standalone Flashcards fallback until a separate retirement decision.

## V5.1.146 A1.22 and mastery proof safety — 2026-09-23

This release combines A1.22 directions and location with DAB-88 proof safety. A1.22 follows A1.21 as a separate mastered and retained concept. The mastery proof now passes at 19/20 with at least 9/10 in each direction, records the missed item for targeted follow-up, and keeps retention strict at 10/10. A1.7–A1.12 have larger unseen proof pools so a failed attempt can be retried. The offline cache includes the new content. Learner history, Supabase schema and authentication are unchanged. Confirm V5.1.146 on a fresh production load and check the A1.22 lesson on a phone. Do not delete browsing data.

## DAB-88 practice breadth — 2026-09-27 (local review)

The next bounded audit slice expands A1.7 negation practice from 10 to 20 contexts, with a minimum of ten subjects and ten verbs. Existing record identities and proof material are preserved. Added rows are validated across their declared formats and against all registered proof text. No scheduler, learner-data, schema, authentication, service, cost or production-release change is included. Phone/PWA acceptance remains outstanding. Continue practice breadth for later ten-item pools, then ambiguity, format enforcement and teaching coverage in the audit's agreed order.

## DAB-88 A1.8 practice breadth — 2026-09-27 (local review)

A1.8 question-word practice now has 20 contexts, four each for waar, wat, wanneer, hoe and wie, spanning at least ten verbs and ten subjects. Added Dutch sentences are distinct from all registered course text. Existing identities, teaching and proof records are preserved; daily scheduling, learner history, services and production-release settings are unchanged. Phone/PWA acceptance remains outstanding. Next: A1.9 practice breadth, then the later small pools before ambiguity, format enforcement and teaching coverage.

## DAB-88 A1.9 practice breadth — 2026-09-27 (local review)

A1.9 perfect tense with zijn practice now has 20 contexts across 16 subjects. All six existing verb families have at least three examples; no new verb family is introduced. Added Dutch sentences are distinct from all registered course text. Existing record identities, teaching and proof material are preserved, including A1.10. No learner-data, scheduler, schema, authentication, service, cost or production-release changes are included. Phone/PWA acceptance remains outstanding. Next: A1.10 separable-verb practice breadth, followed by later small pools and the remaining audit work.

## Compact practice layout — V5.1.185 release, 2026-10-09

The owner approved production deployment and GitHub issue #188 was merged through PR #189. Active Learning, proof and optional Practice screens now share one compact header for Zin, session progress/topic, pause and sync; the bottom navigation remains visible with 44-pixel controls. Direction and task are combined into one label, readiness guidance is one expandable line, and checked answers replace the input with a compact answer summary. The complete Dutch model and English meaning remain visible; longer explanations and answer-counting evidence are available in collapsed details. Vocabulary briefings and injected session screens inherit the same header, while long briefing content scrolls inside the card above the pinned action.

No course rules, question selection, scoring, daily limits, scheduler, learner history, Supabase data/schema/authentication, services, audio path or costs changed. Browser checks covered lesson, vocabulary briefing, unanswered practice and answered practice at a 765×709 viewport with the action and navigation visible. The focused practice/layout suite passes 39/39 and the full suite passes 597/597. The offline cache is `dutch-v5.1.185-20261009-compact-practice-layout`. The owner subsequently confirmed all requested V5.1.185 checks on 11 October 2026. Rollback is the V5.1.184 main source at `cb86de4`; preserve learner history and the standalone Flashcards fallback.

## Speaking later review — V5.1.186 release, 2026-10-11

GitHub issue #183 was merged through PR #184 after the owner approved production deployment. V5.1.186 adds one bounded same-round later review to optional speaking Practice. At most one spoken miss or near miss can return after at least one different original prompt. It uses a fresh recording, reports recovery separately, and cannot repeat again. A miss on the final original prompt does not create filler work. Typed fallback remains available but is writing practice, not speaking evidence.

The release uses offline cache `dutch-v5.1.186-20261011-speaking-later-review`. It does not alter the daily 20, Course, mastery, retention, saved learner history, Supabase schema/data/authentication, provider/model strategy, or the existing transcription function and £5 monthly cap. It may reserve at most one additional £0.02 transcription attempt in a speaking round. The focused speaking suite passed 11/11 and the full suite passed 600/600 locally; the main-branch test and GitHub Pages deployment workflows passed after merge. A local 390×844 browser smoke check confirmed the exact release version, compact speaking screen, reachable primary action and visible bottom navigation. The public origin serves V5.1.186 and the new cache. The owner already accepted a no-cost Mac and real-iPhone interaction simulation; the previously accepted recording and transcription path is unchanged. Refreshing the installed PWA and completing one finite production later-review round remains the post-release confirmation. Rollback is the V5.1.185 main source at `2f2d2f0`; preserve learner history and the standalone Flashcards fallback.

## Test choice before practice briefing — V5.1.187 release, 2026-10-11

GitHub issue #193 corrects the F2 flow reported on the installed V5.1.185 app. When a mastery or retention test is ready, **Choose test or practice** now opens that choice first. Choosing **Practice anyway** then shows the existing once-per-day vocabulary briefing before normal practice. The briefing no longer hides the test choice behind a screen whose only action is **Start practice**.

This is a routing-order correction only. Test readiness, proof content, scoring, the daily 20, scheduling, learner history, Supabase schema/data/authentication, services and costs are unchanged. The owner approved merge and deployment on 11 October. PR #194 merged as `d2f1ee73904a97b16a10616fd7be82f357683aea`; the post-merge 602-test workflow and GitHub Pages deployment passed. The public origin serves V5.1.187 and offline cache `dutch-v5.1.187-20261011-test-choice-first`. Focused routing and proof tests passed 24/24. A 390×844 browser check confirmed that a ready proof opens the test/practice gate first; the pure routing regression confirms that the briefing remains due only after practice is chosen. On 12 October the owner confirmed that **Choose test or practice** passes in the installed PWA. Rollback is V5.1.186 at `97477c6`; preserve learner history and the standalone Flashcards fallback.

## A2.1 past event — V5.1.188 release, 2026-10-17

The owner approved production release on 17 October after reviewing the locked course page and the revised past-event sentences on the development copy. V5.1.188 adds A2.1, Report a simple past event. The topic stays closed until A1.26 has been passed. Course shows it on the A2 path with “Pass the A1 checkpoint first.” The lesson distinguishes a finished event, ik heb gewerkt, from a short story, ik werkte, and teaches ’t kofschip only as the spelling aid for that story form. Practice has 26 contexts and the unseen proof pool has 92 sentences. A2.2–A2.8 are not included, and A1.26 is not built.

The daily 20, five-new-card ceiling, written mastery and retention, learner history, schema, authentication, and services are unchanged. The local suite passed 606/606. PR #206 merged as `3fc2750`; the post-merge test workflow passed, and GitHub Pages serves V5.1.188 with offline cache `dutch-v5.1.188-20261017-a2-past-event`. Rollback is V5.1.187 at `c3322ed`; preserve learner history and the standalone Flashcards fallback. Confirming V5.1.188 and the locked A2.1 topic on the installed phone remains the check after release.

## Flashcard review layout — V5.1.189 release, 2026-10-17

The owner approved production release on 17 October. V5.1.189 adjusts the Flashcard review screen only. The Pause line is removed; leaving uses the bottom menu, and ratings already saved stay saved. The New or Review label sits on the right, and its background wraps only the word. The card fills down to the score buttons, which sit just above the menu. The word and example stay centred. The buttons still appear after the card is turned over, and the card keeps the same height before they appear.

Ratings, scheduling, the daily limits, learner history, schema, authentication, and services are unchanged. The local suite passed 606/606. PR #207 merged as `f43b111`; the post-merge test workflow passed, and GitHub Pages serves V5.1.189 with offline cache `dutch-v5.1.189-20261017-flashcard-layout`. Rollback is V5.1.188 at `d425b67`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed app and turning one card over remains the check on the phone.

## Flashcard word before sentence — V5.1.190 release, 2026-10-17

The owner approved production release on 17 October after trying the word-first Flashcard. The Dutch side now shows the word and its word type. The example sentence appears on the English side, after the meaning, together with the English translation of that sentence. A varied checked example, when one exists, is also shown only after the card is turned. Ratings, scheduling, the daily limits, learner history, schema, authentication, and services are unchanged. The local suite passed 608/608. PR #209 merged as `ec90945`; the post-merge test workflow passed, and GitHub Pages serves V5.1.190 with offline cache `dutch-v5.1.190-20261017-flashcard-word-first`. Rollback is V5.1.189 at `524259e`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed app remains the phone check.

## Flashcard scores during the turn — V5.1.191 release, 2026-10-17

The owner approved production release on 17 October. Again, Hard, Good and Easy now appear as soon as a Flashcard starts turning toward English, instead of waiting until the turn has finished. Turning the card back to Dutch hides them again. The buttons stay outside the turning card, so a tap still rates the card. Ratings, scheduling, the daily limits, learner history, schema, authentication, and services are unchanged. The local suite passed 608/608. PR #211 merged as `a6efabf`; the post-merge test workflow passed, and GitHub Pages serves V5.1.191 with offline cache `dutch-v5.1.191-20261017-flashcard-ratings`. Rollback is V5.1.190 at `8dc2adf`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed app and turning one card over remains the phone check.

## Flashcard Dutch hint — V5.1.192 release, 2026-10-17

The owner approved production release on 17 October after trying the hint. The Dutch side still shows the word and its word type. A Hint button can reveal one Dutch example sentence, and Hide hint puts it away again. The English meaning stays on the other side. A varied checked example, when one exists, is used for that hint and for the sentence shown after the card is turned. Opening the hint does not rate the card. Again, Hard, Good and Easy remain the only actions that move it. Ratings, scheduling, the daily limits, learner history, schema, authentication, and services are unchanged. The local suite passed 608/608. PR #213 merged as `f45ac78` on 18 October; the post-merge test workflow passed, and GitHub Pages serves V5.1.192 with offline cache `dutch-v5.1.192-20261017-flashcard-hint`. Rollback is V5.1.191 at `921aa63`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed app and opening Hint on one Dutch card remains the phone check.

## A1 checkpoint — V5.1.193 release, 2026-10-18

The owner approved production release on 18 October after checking the locked course row on the development copy, and confirmed that a native speaker has accepted the new Dutch. A1.26, the integrated A1 checkpoint, is now on the course path and stays closed until every earlier topic has passed its delayed retention check. It is an unseen written check of everyday situations already studied: ten Dutch-to-English choices and ten typed English-to-Dutch sentences, then a later ten-question retention check. It does not teach a new lesson, it is not an official certificate, and it does not add a new 40-answer practice target. A2.1 stays locked until this checkpoint has been passed and retained. The daily 20, five-new-card ceiling, learner history, schema, authentication, and services are unchanged. The local suite passed 610/610. PR #215 merged as `91a4044`; the post-merge test workflow passed, and GitHub Pages serves V5.1.193 with offline cache `dutch-v5.1.193-20261018-a1-checkpoint`. Rollback is V5.1.192 at `f9ac6b6`; preserve learner history and the standalone Flashcards fallback. Confirming the locked A1.26 row on the installed phone remains the check after release.

## Clearer answers — V5.1.194 release, 2026-10-18

The owner asked for both changes on the live app on 18 October. A missing-letters question now says “Type the missing letters” and “Type one letter for each blank,” and that answer box no longer capitalizes the first letter. Typing the finished word, such as Vind, counts as correct. A different verb still does not. A Flashcard example is chosen before the card is shown, so the English side no longer replaces one example with another after the flip. Ratings, scheduling, the daily 20, the five-new-card ceiling, learner history, schema, authentication, and services are unchanged. The local suite passed 611/611. PR #217 merged as `66c0f8b`; the post-merge test workflow passed, and GitHub Pages serves V5.1.194 with offline cache `dutch-v5.1.194-20261018-clearer-answers`. Rollback is V5.1.193 at `83d2fb4`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed app, then checking one missing-letters question and one flipped Flashcard, remains the phone check.

## Prominent Flashcard hint and cross-device completion — V5.1.195 release, 2026-10-23

The owner accepted the combined phone development preview and approved production release on 23 October. The Dutch face now uses a wide 52-pixel **Show hint** button, changes it to **Hide hint** while the example is visible, and isolates its tap from the surrounding card so it cannot accidentally turn to English. The safe sandbox mirrors the live card.

Cross-device completion now applies the existing previous-day retention setting when reconstructing the effective new-card allowance. If another device has completed the shared review batch and the established retention rule reduced new cards to zero, the dashboard and top-right status both close the day. Zero due cards alone still cannot imply completion: shared review activity is required, and any remaining due review keeps the batch open.

The 17 focused Hint and completion tests and all 614 local tests pass. A 390×844 check against the shared collection reproduced 0 reviews due, 0 new cards, and 58 ratings, then showed **Flashcards complete** consistently without writing shared data. Ratings, scheduling rules, the retention threshold, the daily limits, learner history, Supabase schema/data/authentication, services, and costs are unchanged. PR #221 merged as `ff1103e`; its pre-merge and post-merge test workflows passed, and the GitHub Pages deployment completed successfully. Production serves V5.1.195 with offline cache `dutch-v5.1.195-20261023-flashcard-hint-completion`; the deployed HTML, service worker, and five changed runtime modules/styles all match the merged source. Rollback is the V5.1.194 main source at `66c0f8b`; preserve learner history and the standalone Flashcards fallback. Refreshing the installed iPhone PWA, checking the version and Hint button, and confirming the next eligible cross-device completion remain the post-release checks.


## Development question gallery — local candidate, 25 October 2026

On `codex/question-gallery-pr`, development Settings offers one labelled example of each of the nine daily question kinds, one question at a time. It uses the existing exercise generator and scorer with synthetic coffee sentences. Choices, word tiles, missing forms/letters, written answers, hold-for-help, feedback, retry, listening text fallback and the speaking typed fallback stay in memory. Switching types clears that example; refreshing clears the gallery. This is a diagnostic review tool, not a new learning format or a promotion into daily study.

Speaking is explicitly a no-cost sample-transcript simulation: no recording, browser recognition, transcription request or speaking evidence. Listening reuses the existing audio path with a visible text fallback and explicitly does not establish unseen listening ability. The entry is absent on the production hostname. Gallery assets are listed in the offline cache; no production release version or cache identifier is changed.

The PR is based on current production/source `26272d5` (V5.1.195). The original development workspace and unrelated edits are preserved separately. The owner confirmed the gallery checks passed on Mac and mobile on 25 October 2026; the owner subsequently approved merge and deployment on 25 October 2026.

Validation and remaining acceptance are recorded in `docs/question-gallery-review.md`. No change to daily limits, scheduler, proofs, learner data, schema, authentication, provider strategy, protected functions or production services. At preparation, merge/deployment evidence was pending; the release handoff records the final outcome. Rollback: remove the gallery script/style entry and asset entries, or revert only the gallery files; production study and standalone Flashcards remain available.

## Study reliability fixes — V5.1.197 release, 4 November 2026

`codex/study-reliability-fixes` isolates two owner-reported fixes on fetched production V5.1.196 (`32895cc`). The older question-gallery checkout and its unfinished changes remain untouched. Only the listening helper/UI, warning presentation, focused tests and this note are included.

Choosing the daily listening text fallback consumes the existing listening beat while preserving the same item, recognition-only evidence and the 20-question limit. Successful Learning-answer and complete Flashcard-rating/history saves clear their preceding warning while preserving a different warning arriving during the save. Automatic and manual Learning sync panel messages now reflect confirmed success or failure. Connectivity returning alone does not clear an unconfirmed save error.

Runtime files: `src/engine/learner.js`, `src/ui/app.js`, `src/ui/flashcards-preview.js`, `src/ui/v51.js`. Tests: `tests/listen-speak-practice.test.js`, `tests/save-warning-recovery.test.js`. No scheduler policy, proof rule, learner-history rewrite, schema, authentication, services, provider or cost change. Existing save requests and retry behaviour are unchanged; this does not address duplicate-history risks from ambiguous network failures. No production data was accessed or changed.

Real-device acceptance is pending: on a development copy, convert listening to text, answer, pause/resume and finish without replacement audio; then simulate a failed save, successful retry and a later failure, verifying current warning text. The original audio playback failure is undiagnosed. Nothing merged or deployed; release version/cache changes await release approval. Rollback is production `32895cc`, preserving all learner history and the standalone Flashcards fallback. No Linear update was made; DAB-168 supplies historical fallback context.

Validation: the production-based candidate passes all 629 tests (`npm test`), modified UI JavaScript syntax checks and diff whitespace checks. Regression coverage includes correct/incorrect fallback, save/resume, daily completion, warning recovery, later errors and a separate warning arriving during a Flashcard save. Browser/device acceptance remains outstanding.

Owner acceptance and explicit merge/deploy approval received on 4 November 2026. Device used for acceptance was not specified; installed iPhone/PWA post-release confirmation remains pending. Release metadata is V5.1.197 with cache `dutch-v5.1.197-20261104-study-reliability`. Production remains V5.1.196 until deployment verification.


### Verified V5.1.197 release

The owner accepted both fixes and explicitly approved merge and deployment. PR #228 merged as `b952b8d1e5961a2108523148aac1546d2cd10ae2`. Both PR test checks, the post-merge Tests run `41899953925`, and GitHub Pages deployment `41899952936` succeeded. The local release suite passes 629/629. Live `index.html`, `sw.js`, `src/engine/learner.js`, `src/ui/app.js`, `src/ui/flashcards-preview.js` and `src/ui/v51.js` match tested release source byte for byte. Production now serves V5.1.197 and cache `dutch-v5.1.197-20261104-study-reliability`.

Linear DAB-208 records release scope, acceptance, checks and safeguards. No learner data was changed by release operations, and no schema, authentication, service or cost change occurred. Installed iPhone/PWA refresh and a normal session confirming recovery remain pending; no exact acceptance device or cross-device verification is claimed. Rollback is V5.1.196 at `32895cc`; preserve learner history and the standalone Flashcards fallback. The earlier candidate/pending statements above describe the pre-release sequence and are superseded by this verified release record.


## Bounded Flashcard catch-up — local candidate, 7 November 2026

Owner-approved DAB-209 is implemented on `codex/bounded-flashcard-catchup`, based on production V5.1.197 `a808204`. A 152-card backlog now offers at most the configured daily answer allowance (60), counting every saved rating including Again retries and new-card answers. Disabled retains unlimited mode. The queue selects oldest due cards first without rewriting unselected dates/history. Shared saved history supplies the remaining daily allowance on reopening or another device’s fresh load. Opening review load keeps new cards paused for a backlog, without replenishing allowance as cards are completed.

The dashboard distinguishes today’s batch from the full remaining backlog. Completion is valid with overdue cards still outstanding. Optional extra review is a separately labelled batch of at most 20 answers with no new cards; the daily completion marker stays closed. Pause uses the existing main navigation. Scheduling after a rating, score/history writes, standalone Flashcards, the daily Learning 20 and proofs are unchanged. No Supabase schema, authentication, protected function, service, provider or cost changes; no production data was read or written.

Files: `src/engine/flashcard-session.js`, `src/engine/flashcards.js`, `src/ui/flashcards-preview.js`, `src/ui/flashcard-completion-sync.js`, `src/ui/flashcard-settings.js`; focused tests in `tests/flashcard-catchup.test.js` and updated compatibility assertions in the existing Flashcard/mobile suites. DESIGN.md records the approved policy. No runtime version/cache changes, merge or deployment.

Validation: focused batch/engine tests 28/28 and existing UI compatibility tests 32/32 passed; the full suite passed 633/633 before final copy corrections. Synthetic 390-pixel browser fixture verified a 59-answer history plus an Again answer ends the daily batch at 60, leaves the backlog visible, disables normal restart, and permits a labelled 20-answer optional extra. Fixture requests are mocked and cannot save learner data. Automated simulation covers 152 due cards, retries, partial history, failed unsaved work, fresh second-device history, next-day reset, disabled cap, oldest-first selection and unchanged unselected records.

Remaining acceptance: real iPhone/PWA layout and normal batch; pause/reopen; sequential Mac/iPhone shared-history refresh; failed save/retry; optional extra completion. Simultaneously open devices can still hold stale history; the existing save model does not provide an atomic cross-device quota, and this change does not claim one. Standalone Flashcards remains unchanged as fallback and does not enforce this new Zin limit. Concurrent multi-device study is not validated. Existing ambiguous-network retry/history duplication risks remain unchanged.

Rollback: revert the DAB-209 source/docs/tests to V5.1.197 without changing learner data; retain the standalone fallback. Deployment requires owner acceptance and explicit release approval. Linear DAB-209 remains In Progress pending device acceptance.

Final validation: 634/634 tests pass after the final copy and midnight rollover safeguard. A batch left open across midnight reloads before another rating is written, avoiding use of yesterday’s budget. Updated regression assertions preserve course intake and mobile flip controls under the approved policy. JavaScript syntax and `git diff --check` pass. README’s public description remains accurate and was not changed. Exact source diff reviewed; real-device acceptance remains pending.


DAB-209 display clarification: owner requested the full due count be labelled **Total backlog**, with **Today’s reviews** shown prominently in the heading and first metric. It shows the smaller of due reviews and remaining daily answer allowance, or zero after completion; retries are explicitly included. The four summary metrics are Today’s reviews, Total backlog, New available and Done today. The configured new ceiling remains in Settings and allowance copy. External completion reconciliation also clears Today’s reviews to zero. This is presentation only; batch limits, scheduling, learner history and services are unchanged.

Display clarification validation: focused catch-up suite 6/6 and full `npm test` 635/635 pass; syntax and diff checks pass. Visual acceptance of the clarified normal-interface display remains pending. No merge or deployment.


## DAB-209 V5.1.198 release preparation

Owner reviewed the normal Zin interface with an actual-card read-only snapshot, accepted the clearer Today’s reviews / Total backlog display, and explicitly requested production deployment. Exact acceptance device was not specified; real installed-iPhone/PWA and sequential cross-device confirmation remain post-release checks. Release metadata is V5.1.198 with offline cache `dutch-v5.1.198-20261107-bounded-catchup`. Test previews and snapshot data remain outside the repository and are not part of the release. No production data rewrite, schema, authentication, service or cost change. Rollback is V5.1.197 `a808204`; standalone Flashcards remains the fallback. Production is V5.1.197 until deployment is verified.


## Verified V5.1.198 production release

Owner accepted the normal Zin preview with a read-only actual-card snapshot and explicitly requested production release. PR #231 merged as `83cd2c334d78e4423a610a28be25c2cb1d8edeb0`. Both PR checks passed, post-merge Tests `42426497294` succeeded and Pages deployment `42426497230` succeeded. All 635 local tests pass. Live `index.html`, `sw.js` and the five changed runtime modules match tested release source byte for byte. Production serves V5.1.198 with cache `dutch-v5.1.198-20261107-bounded-catchup`.

DAB-209 records scope, owner acceptance and verified deployment. Earlier candidate/pending-release notes describe the pre-release sequence and are superseded by this record. The actual-card snapshot was read only for the local acceptance preview; test ratings were simulated locally. No snapshot/test-server files are committed or deployed, and no production learner state, due dates or history were rewritten by release operations. Database schema, authentication, protected functions, services and costs are unchanged.

Installed-iPhone/PWA refresh, normal daily completion and sequential Mac/iPhone confirmation remain post-release checks; exact acceptance device was not specified. Concurrent stale sessions and the standalone fallback retain the limitations documented above. Rollback is V5.1.197 at `a808204`, preserving learner history and the standalone Flashcards fallback. DESIGN.md and README describe the approved policy.

## Compact Flashcards summary — local candidate, 12 November 2026

Owner approved condensing the dashboard and removing Live data. Branch `codex/compact-flashcard-summary` starts at V5.1.198 release source `83cd2c3`, isolated from the older checkout's unrelated edits. `src/ui/flashcards-preview.js` now shows Today's Flashcards, remaining daily reviews, completed answers, one new-card sentence and Start reviews before a collapsed Details disclosure. Backlog, allowance/retry explanations and course intake information remain in Details. Course intake copy now respects the actual remaining new allowance. `src/ui/flashcards-preview.css` styles the compact summary and accessible disclosure target; `tests/flashcard-summary.test.js` exercises rendering and intake copy.

Focused tests pass 21/21; full `npm test` passes 638/638. JavaScript syntax and diff whitespace checks pass. Exact diff reviewed. Browser visual and real iPhone/PWA checks remain outstanding: confirm Start reviews is visible above navigation, Details expands, completion disables normal restart and optional extra remains available. No visual/device acceptance is claimed.

Daily limits, scheduler, ratings, sync indicators/warnings, learner history, schema, authentication, services, hosting and costs are unchanged. No production learner data accessed. No version/cache bump, merge or deployment. Rollback is reverting only these four files' task changes; production V5.1.198 and standalone Flashcards remain available. DESIGN.md and README need no change. Related Linear DAB-209 reviewed; its completed release status is unchanged. This candidate awaits layout acceptance and explicit release approval.

Owner review, 12 November: restored the four visible metrics (Today's reviews, Total backlog, New available, Done today); explanations remain collapsed beneath the action. Updated catch-up and summary regression assertions for this approved presentation. The temporary layout preview originally omitted separately injected panels; it now includes the existing Sentence maintenance panel with an empty synthetic queue. Production Sentence Queue code and data are untouched. Preview does not represent the owner's actual queue or support queue maintenance. Real-device layout acceptance remains pending.

Owner-approved secondary action tidy: Start reviews remains primary; Session details and View report share a compact secondary row with matching typography, 48px minimum targets, focus outlines and a subtle divider. Details retains native disclosure behaviour; report retains its existing navigation handler. Changed files remain the summary JS/CSS, summary/catch-up tests and this note; no study/data/service/cost impact. Temporary preview regenerated and report placeholder is now visible (previous preview hid it). Focused tests pass 10/10. Phone/PWA visual acceptance still required; no merge/deploy. Rollback only these task edits, preserving the production and standalone fallback.


Release authorised by owner on 12 November 2026. Preparing V5.1.199 and cache dutch-v5.1.199-20261112-compact-flashcards. Reviewed screenshot acceptance covers the compact summary and secondary actions; real installed-PWA refresh remains a post-release check. No data/schema/auth/service/cost changes. Rollback source is V5.1.198 d194603; preserve learner history and standalone fallback. Full suite before release metadata: 639/639.


## V5.1.199 verified production release — 12 November 2026

Owner explicitly authorised production deployment after reviewing the compact layout. PR #233 merged as 7e553b6c41e52917b4ab9e8d0e10cf7260112f63 after both PR checks passed. Full local suite passed 639/639, including the release cache assertion. GitHub Pages deployment 43259979542 succeeded. Live index.html, sw.js, summary JS and CSS match tested source byte for byte. Cache is dutch-v5.1.199-20261112-compact-flashcards. Four metrics remain visible, Live data is removed, explanatory text is under Session details, and View report shares its secondary row. Sentence Queue implementation is unchanged; temporary synthetic preview files were not deployed.

No learner-data rewrite, schema, authentication, service, scheduling or cost changes. Rollback is V5.1.198 d194603, preserving learner history and standalone Flashcards. Installed-iPhone/PWA refresh and layout confirmation remain outstanding; screenshot review is not claimed as installed-device verification. Related Linear DAB-209 records release progress.


## Keyboard clipping follow-up — V5.1.204 candidate, 26 November 2026

The owner supplied another screenshot with the input and Check Answer still hidden. A subsequent Course screenshot confirms V5.1.203 on the phone. Public main still reports V5.1.203, and its shell files match the first released fix. The original fix has failed device acceptance.

A newly added regression reproduces a missed detection case: when the browser resizes both the layout and visual viewports to 400px, their height difference is zero and the previous keyboard layout never activates. This is a confirmed code gap, not a claim that the screenshot proves the phone's viewport measurements. The candidate adds a constrained surface fallback (visual width below 760px and height below 520px) for focused study text inputs, preserving zoom exclusion, blur/button-tap stability and restoration when full height returns. Focused question cards also allow vertical scrolling, prevent direct children from flex-shrinking the answer away, expose the answer area's contents and keep the primary action sticky even if keyboard detection is unavailable. Desktop short/wide surfaces do not activate the phone fallback.

Files: `src/ui/shell.js`, `src/ui/shell.css`, `tests/study-viewport.test.js`, this note. Pre-edit checkpoint: `/tmp/zin-keyboard-followup-checkpoint/`. Isolated V5.1.203 candidate: `/tmp/zin-keyboard-followup-candidate/`, excluding the separate Flashcard example guard and all unrelated local work. The pre-fix short-phone regression fails; the corrected focused viewport/mobile/shell suite passes 20/20. Full-suite results are recorded below. No runtime dependency or new asset. Existing Git metadata restrictions prevent a local branch. Release preparation adds index.html, package.json, sw.js, README and the existing cache assertion in tests/speaking-practice.test.js. Cache: `dutch-v5.1.204-20261126-keyboard-fallback`. The owner’s prior textbox production-release request remains the release authority.

No learning, daily limit, proof/readiness, scoring, persistence, data, schema, authentication, audio/speech implementation or cost change. Production V5.1.203 and standalone Flashcards remain available. Rollback only this follow-up's shell/test/doc changes to their checkpoint; preserve the original V5.1.203 fix, learner history, storage codec/readers, Flashcard candidate and other local edits.

Real iPhone Chrome/SwiftKey and installed-PWA validation remains required. Load V5.1.204 and confirm the version after pausing; do not clear browser data. Check focused input/Check Answer visibility, help press/release, scrolling, keyboard dismiss/reopen and normal layout restoration. Browser rendering has not been verified under this session's existing preview restrictions. Do not infer device success from mocked viewport tests.

Validation: 678/678 tests pass on the isolated release source; 633/633 pass in the preserved primary checkout. Focused checks pass 20/20. Syntax and whitespace checks pass. Exact follow-up diff reviewed; browser/device rendering remains unverified. Release status will be confirmed after commit/CI/deployment. DAB-215 tracks the follow-up and remains In Progress until device acceptance.


## Proposed Flashcard example-quality audit — DAB-214

[DAB-214](https://linear.app/dabutchart/issue/DAB-214) remains Backlog. It calls for a read-only audit and an owner-reviewed quality-gate proposal covering target-word use, grammar/naturalness, intended sense, English translation, saved originals/caches, uncertainty fallback and validation evidence. Additional AI review is a possible supplement only, with owner-approved daily/monthly caps before paid work. Reviewed-only normal examples, protected-generator changes and data/cache-model changes remain proposals, not implemented or approved policy. `DESIGN.md` is unchanged.



## F4 unseen-proof recovery — local candidate, 1 December 2026

[DAB-239](https://linear.app/dabutchart/issue/DAB-239) records the owner's missing-test report and request for resolution. A read-only production check found 1,460 saved attempts matching the separate attempt log by ID, with none missing in either direction. F4 passed mastery on 23 November, then failed retention 9/10 on 27 November. Its saved status is proof-ready, but 70 of 80 original proof sentences are exposed. Ten unseen sentences cannot supply the required twenty-question mastery retest. Practice cannot replenish that pool.

The isolated candidate is based on V5.1.205 main, reconstructed from local origin/main V5.1.202 plus all twelve changed/added current-main files read through GitHub. Comparison confirms the learning engine and original F4 content have not changed. A clean baseline checkpoint and codex/f4-proof-capacity-recovery branch are in /tmp/zin-f4-recovery. The older primary checkout and its unrelated local edits remain preserved. The focused change touches src/content/a1-proof-capacity.js, tests/f4-proof-recovery.test.js and this note only.

Forty additive proof-only sentences recombine the earlier F2 nouns de vrouw, de jongen and de hond with existing F4 adjectives. They retain subject + zijn + adjective, use natural human/animal descriptions, and add no grammar or vocabulary beyond the existing teaching. All original sentences and IDs are unchanged. No new asset is needed: the existing capacity module is already in the offline cache. The learner's current exposure ledger leaves fifty unseen F4 questions after the addition. A replay on a read-only projection of the saved state opens the mastery offer on 2 December, while 1 December stays closed at twenty answers. Completed practice plus existing taught-word records cover every token of all forty additions; moe has a saved taughtAt of 1 December. No production state was uploaded or modified.

Three focused regressions check forty distinct additions without collisions, vocabulary from earlier/current practice, unchanged original F4 rows, correct finite-verb metadata, scoring of every addition in both written directions, and a synthetic exhausted state completing failed mastery, next-day passing mastery and delayed passing retention with fifty unique unseen questions. This is finite extra capacity, not an unlimited supply; another failure sequence can exhaust it again. No redesign of the proof policy is included.

No scheduler, daily allowance, proof threshold, learning evidence policy, learner history, persistence, schema, authentication, provider, protected function, service or running-cost changes. DESIGN.md and README need no product-direction change. No merge, deployment or version/cache bump. Real iPhone/PWA cache/version and test-offer acceptance remain outstanding; no real study session was opened. Release requires explicit owner approval. Rollback only this additive content, its test and note, preserving existing history, storage codec/readers and both Flashcards routes. An app cache/version release must accompany any later deployment so installed clients receive the content.

Validation: all 685 tests pass on the isolated V5.1.205-source candidate; all 636 tests pass in the preserved older primary checkout. Three focused F4 regressions pass, including both directions for all forty additions and the fifty-question recovery sequence. Exact diff and git diff --check pass. The isolated content/test/documentation change is committed on codex/f4-proof-capacity-recovery; no remote merge or deployment occurred.



## Course test visibility — local candidate, 1 December 2026

The owner approved the preferred compact status strip and direct Test/Practise approach after the F4 capacity investigation. [DAB-211](https://linear.app/dabutchart/issue/DAB-211) tracks this continuation of the earlier unreleased direct-action proposal. The isolated branch codex/course-test-visibility at /tmp/zin-test-visibility starts from verified V5.1.206 source (main 7627a437125ffd63836d334adc93e0c3b656d44d); a clean local Git checkpoint precedes this work. The older primary checkout and its unrelated changes are untouched.

Runtime files: src/ui/course-overview.js, src/ui/course-overview.css, src/ui/app.js, src/ui/learning-session-refinements.js. The current Course topic and its detail show a short test-status strip: mastery/retake ready with count, retention due today with count, the waiting retention date, next-day availability, preparation, content unavailable, or test in progress. Eligibility explanations sit in closed Test details. The previous topic's waiting retention date remains visible while the successor is current. Ready states expose direct primary Test and secondary Practise instead buttons, with a short shared-daily-budget warning and 48px targets. Test rechecks current eligibility and enters existing proof preparation. Explicit Practice retains the daily vocabulary briefing and bypasses the redundant choice gate; active-proof resume skips the practice briefing. Legacy entry routes retain the existing test choice gate, with corrected ten-question retention-budget copy. Latest-test results default collapsed; retained explanations about saved successor practice remain available in a closed disclosure. No exposure of proof sentences is added.

Regression coverage: new tests/course-test-visibility.test.js and updated course-path, mastery-offer-readiness, mastery-readiness, practice-briefing-start and learning-experience-refinements tests. It checks first mastery/retake labels, waiting dates, due retention at ten questions left, insufficient daily capacity, completed-day closure, next-day rollover, exhausted content without a false tomorrow promise, proof resume, read-only rendering, live eligibility recheck, an unanswered practice question replaced safely by proof, direct routes, briefing preservation, save-error visibility and retry. Existing F2 recovery explanations remain tested, including preservation of saved next-topic practice. DESIGN.md records the explicitly approved controls; README and production release state remain unchanged.

No engine/scheduler, daily-20, new-card, evidence/scoring, proof standards, learner-history, persistence/sync, schema, authentication, audio/speech, protected-function, provider, dependency, service or running-cost change. No production learner data was read for this UI task or written. Existing modules/styles are already cached; no new runtime asset, version/cache bump, merge or deployment. Production stays V5.1.206. Rollback this candidate by reverting its four UI files, scoped tests and design/development notes, retaining all study history, current storage codecs, F4 capacity fix and both Flashcards routes.

The local HTTP preview server was denied permission to bind a socket. No attempt to bypass that restriction was made. Browser rendering and real iPhone/PWA/Mac acceptance remain outstanding. Before release, check short/wide phone layouts, date and unavailable states, Test/Practise actions and warning, first-day briefing continuation, active-proof resume/reload, save failures, complete-day closure and next-day availability using synthetic progress only. Verify audio/speech paths and installed-cache pickup as relevant after a separately approved release. These are outstanding checks, not completed device acceptance. No separate deployment approval for this UI change has been given.

Validation: all 698 tests pass; the focused Course/readiness/retention/briefing/recovery suite passes 60/60. JavaScript syntax and git diff --check pass. Exact scoped diff reviewed; browser/device layout and end-to-end rendering remain unverified because preview hosting is blocked. No merge/deployment.



## Unanswered mastery choice — local candidate, 4 December 2026

Owner request: selecting a mastery test must not remove the Test/Practise choice when returning to Learning before submitting an answer. [DAB-241](https://linear.app/dabutchart/issue/DAB-241) tracks this bounded follow-up to released DAB-211. Baseline: verified current main V5.1.207 fde358addcd23bebd3b769716d967a9f65553879; clean checkpoint and branch codex/unanswered-mastery-choice in /tmp/zin-unanswered-mastery. The older primary checkout and unrelated edits remain untouched.

Runtime files: src/engine/learner.js, src/ui/app.js, src/ui/course-overview.js, src/ui/learning-session-refinements.js. Existing mastery selection with twenty valid distinct question IDs, index zero, no attempt IDs, no matching scored attempts, and no conflicting pending question returns a resumable offer while the full daily allowance remains. Course/topic detail show Continue mastery test and Practise instead. Legacy Learning entry offers the same choice. Continuing uses the exact existing proof and pending question; it does not choose fresh proof material again. Choosing practice rechecks the latest saved state, clears only the unanswered mastery selection/pending question and retains the normal daily vocabulary briefing. All exposure records, progress, reports, attempts and daily count remain intact. A displayed test sentence stays exposed and cannot be reused as unseen; repeated start/leave cycles can therefore consume fresh capacity. That novelty safeguard is deliberate.

The first scored mastery answer, correct or incorrect, restores the existing locked resume route. A remotely recorded matching question answer or an inconsistent proof also blocks release. A stale Practice action after a scored answer resumes the test instead of discarding it. Retention tests are unchanged. The exception cannot refill daily capacity, create a failure report or award progress. DESIGN.md records the explicitly approved behaviour.

Regression files: new tests/unanswered-mastery-choice.test.js plus tests/course-test-visibility.test.js and tests/practice-briefing-start.test.js. Coverage includes restored path/topic choices, exact-question continuation after save/reopen, practice switch without evidence/history loss, retained briefing, no extra scored work from navigation, first-answer locking for both right/wrong answers, retention/inconsistent-state guards, unseen exposure preservation and a scored-answer/stale-click boundary. Tests use synthetic state only. No production learner-data read/write, schema, authentication, provider, service, dependency or cost changes. Existing modules remain in the offline cache; no version/cache bump, merge or deployment in this candidate. A later release needs installed-cache pickup verification.

Manual checks outstanding: real phone/PWA and Mac start mastery → return to Course → Continue test / Practise instead, reload before answering, briefing continuation, first answer → return → Resume only, and unchanged retention behaviour. No real study session or device validation was performed. Rollback is a focused revert of these four runtime files, scoped tests and documentation; keep learner history, exposures, V5.1.207 test visibility, F4 content, storage codecs and both Flashcards routes.

Validation: all 707 tests pass; final focused unanswered-mastery/Course/briefing suite passes 31/31. JavaScript syntax and git diff --check pass. Exact runtime/test diff reviewed. No merge, deployment or real-device verification.


DAB-242 release validation: all 707 tests pass; 36 focused rendering/readiness/unanswered-choice checks pass. JavaScript syntax and git diff --check pass. Exact runtime diff is limited to the existing Course renderer and stylesheet; no engine, routing or learner-data change. Publication was explicitly authorised with the screenshot request. Deployment/public-resource and installed-device verification are recorded separately.


## V5.1.210 — Direct retained-topic review

User-authorised change: show Review needed and a direct Review action for retained topics needing maintenance. Reuses typed maintenance scoring and the daily 20; checks due dates, existing questions/tests, ready proof priority and the maintenance budget transactionally. No learner data migration or proof-history rewrite. Validation: all 713 tests pass, including six new direct-review, priority, persistence and rendering checks using synthetic learner states. Device layout, signed-in PWA reopen and one genuine scheduled review remain the acceptance checks. [DAB-249](https://linear.app/dabutchart/issue/DAB-249) stays In Progress until a retained topic offers an enabled **Review** during normal study.
