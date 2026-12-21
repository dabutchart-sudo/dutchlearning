# DAB-214 — Flashcard example quality gate proposal

Status: discovery candidate on a branch from V6.0.0 `main`. This document does not approve a new production study policy, provider call, cache migration or card edit.

## What is verified

- The saved card's Dutch/English pair is always placed first in `mergeSentenceBank`. `shownReviewSentence` filters cached alternatives using `sentenceUsesCardWord`, but explicitly allows the exact saved pair as a fallback. This protects against some synonym substitutions; it does not validate the saved pair's grammar, sense or translation.
- `inspectSentenceBanks` and generation readiness count structurally complete pairs before the display filter. A five-pair bank can be labelled ready even when fewer pairs can actually be shown. Filtering does not itself generate or spend money.
- The deployed `generate-sentences` function was read on 21 December 2026 at version 17. It accepts one to five authenticated card IDs, reserves one of 20 per-user request slots per UTC day, calls `gpt-5-mini` once per batch, requests five pairs per card under a strict JSON schema, and returns them for local caching. Its shape checks do not prove meaning or translation. A failed upstream request can still consume a reserved slot. No new provider call was made for this audit.
- A private read-only sample includes a saved example whose English changes the sense of *opgeven*, a likely translation problem with *aandringen*, and a broken character sequence in another Dutch sentence. These are review candidates, not a prevalence estimate. The raw private cards and cache are absent from this repository.

## Read-only audit method

Run `node scripts/audit-flashcard-example-quality.mjs /private/path/cards.json` on a **private** export. The input is either an array of card rows or `{ "cards": [...], "cacheByCard": { "<card-id>": { "sentences": [{ "nl": "...", "en": "..." }] } } }`. Cached sentences are optional. The script reads the file and prints only counts and a few card IDs for each category; it neither writes a file nor calls a service.

The categories are missing saved pairs, target-form candidates in saved/cached Dutch, likely broken encoding, structurally invalid cached pairs, and labelled multiple meanings. They are a **triage queue**. A lexical hit may be the wrong sense, a grammatical error, or a mistranslation. A lexical miss may be a valid variant, inflection, separable verb or phrase the simple guard cannot understand. Broken-encoding detection is deliberately broad and can produce false positives. The script cannot certify anything by counting it.

Review a small stratified set first: every currently flagged card, examples from each mechanical category, apparently clean random originals, multiword cards, irregular and separable verbs, and cards with several labelled senses. Inspect the selected pair as the learner sees it, the headword and its intended gloss, the cached alternatives when available, and the English sentence together. The browser cache lives on each device; an exported database row is not a complete cache audit. Do not upload a private export or raw review text to a public PR.

## Proposed editorial decision per pair

| Check | Reviewer question | If uncertain or failed |
| --- | --- | --- |
| Target form | Does the Dutch sentence use this headword, acceptable variant or inflection? | Do not show that alternative; inspect multiword and separable forms manually. |
| Intended sense | Does its use teach the gloss actually on this card, including the marked a)/b) sense? | Reject or rewrite for the intended sense; a word's mere presence is insufficient. |
| Dutch quality | Is the grammar, spelling, punctuation and beginner-level phrasing natural? | Correct with a second look or omit the optional example. |
| English pair | Does the English convey the whole Dutch sentence and the same sense? | Correct the pair together; never keep a plausible Dutch sentence with a mismatched English explanation. |
| Provenance | Which source and exact text did the reviewer approve, and when? | Leave as unreviewed. A text edit invalidates its approval. |

“Reviewed” should mean an identified competent Dutch/English reviewer accepted the **exact pair for the card's stated sense**, with a recorded outcome and date. Automated checks and another model can suggest problems, but cannot award that status. Record `accepted`, `corrected`, `rejected`, or `needs clarification` with a short reason. An accepted original is not an automatic endorsement of cached alternatives for that card.

## Product decision for the owner

The safest eventual policy is to show an approved pair when available; otherwise omit the optional sentence and continue the word-focused card. Where a currently saved original is uncertain, do not silently label it approved or replace it with unreviewed generated text. This changes today's fallback presentation and therefore needs an explicit owner decision and real device review. Do not hide all existing sentences at once: start with a reviewed, reversible small cohort and measure whether missing context harms study.

Implementation options to decide before coding:

1. **Small curated cohort first (recommended):** select due/flagged and known high-risk cards, approve exact pairs, compare the review experience, and retain a reversible legacy path outside the cohort. No new AI service is needed.
2. **Automated AI second opinion:** only if the first cohort shows enough value to justify cost. It remains triage, not approval. Specify a hard per-day and per-month spend ceiling, usage logging and offline/quota behaviour before any request; the proposed incremental AI-review budget for this discovery stage is **zero calls and £0**.
3. **Full reviewed-only policy:** requires a cross-device provenance store or an equivalent compatible sidecar, cache invalidation by exact text, migration/rollback, and a plan for unreviewed cards. This is a separate product/data-model decision.

The existing generator's 20 requests/day is a request quota, not a currency ceiling. Do not increase automatic generation or trigger it on a rejected display pair. Keep the server key boundary and the saved rating/history contract intact.

## Acceptance before a runtime rollout

- A Dutch/English reviewer adjudicates the selected cohort and records corrected, rejected and ambiguous examples. Include the known wrong-meaning, broken-encoding, separable verb, irregular form and multiple-sense cases, plus clean controls.
- Automated positive and negative cases cover target word/inflection, synonym substitution, wrong intended sense with the right word, Dutch/English mismatch, missing original, broken encoding, cached duplicates and text changed after approval. Meaning and translation cases need editorial fixtures rather than a claim that the lexical algorithm can judge them.
- On iPhone/PWA, check Hint, flip and rating on approved, unreviewed, offline, stale-cache and no-example states; the chosen pair stays stable. Verify that a service failure never blocks a review or changes Again/Hard/Good/Easy and that no extra paid retries occur.
- No card ID, interval, due date, review history, learner evidence or saved original is rewritten by the audit. Any later correction needs a separately reviewable data plan and rollback. Preserve standalone Flashcards.

## Owner decision and next gate

The owner approved an approximately 20-example reversible cohort, uncertain examples optional and schedules/scores unchanged, and appointed the assistant to conduct a first Dutch/English review on 21 December 2026. A deliberately stratified read-only 20-card pass found five exact saved pairs provisionally usable; the other 15 need correction, clarification or rejection. This is a stress sample, not a population defect estimate. Its card IDs, text-level reasoning and category decisions are in the owner's private report “Zin V6 Flashcard example cohort review 2026-12-21.md”; no raw private card text or IDs are in this public branch. The browser-local generated alternatives remain unaudited.

The next development scope is a bounded optional-example presentation and exact-pair provenance path, followed by iPhone/PWA review and a correction plan. Keep uncertain saved pairs unendorsed; no learner history, ratings or saved cards were changed by the first pass. The sentence-variation work in DAB-255 depends on this sense/translation rule and remains unregistered.

### Concrete limited-trial implementation choice

The proposed trial targets only the five provisionally accepted **exact saved pairs** from the private review report. On those cards, display the pair only while its card ID, headword/gloss, Dutch sentence and English sentence still match the reviewed snapshot. An edit invalidates approval. Do not treat the existing generated bank as reviewed. For an unresolved or changed pair in the trial cohort, omit the optional sentence on both front Hint and back; keep the word, translation, flip and four rating actions usable. Outside the cohort, preserve the current sentence behavior. The trial's scope and rollback must be visible to maintainers, not presented as a new learner score.

For cross-device reliability, the recommended production design is an **additive, restricted approval sidecar** keyed by card and exact-pair fingerprint, with reviewer/outcome/time and source provenance. Read it alongside cards, cache the latest valid approval for offline use, and match it to the actual card text before showing anything. Do not rewrite cards or history, and do not allow a network failure to block reviews. A second device must see an approval after refresh and a changed card must fail closed for the optional example. This requires a reviewed Supabase table, access policy, client integration and migration/rollback plan; none is in this discovery PR. A local-only preview can test the visuals but would not verify cross-device behavior and should never be mistaken for the final trial. The owner must approve the additive data-model change before a migration is applied.
