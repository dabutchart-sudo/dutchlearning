# DAB-255 — optional F2 variation pilot

This is a standalone development preview at `preview/variation-pilot.html`. It is deliberately outside `index.html`, the service-worker asset set, the registered course corpus, and the normal Learning/Flashcard routes. It writes no local or remote state and makes no API calls. Reloading resets the five in-memory self-reports.

Five editorial candidates recombine only Dutch tokens present in F2 practice. A read-only aggregate check of the 13 December learner snapshot found each candidate token in at least one completed F2 practice attempt, but that is exposure, not independent recall. A focused test rejects exact reuse of any registered Dutch sentence and any token absent from F2 practice. The preview allows a learner to write, reveal one sample answer, and self-report whether they could produce it. It does not mark alternate translations wrong or claim a mastery score. It preserves the current 20-question day, 20/10 proofs, unseen reserve, ratings, scheduling and learner history.

The candidates are **not certified Dutch content**. Before any live app integration, a competent Dutch reviewer should independently confirm grammar, naturalness, intended word sense and English translation; review near duplicates against the protected proof pool; and check ambiguity and valid alternatives. An accepted candidate must acquire stable provenance and a rollback path. Do not silently place these rows in the registered `practice` pool: that would change normal question selection and exposure.

The read-only audit of 14 December is in `Zin-6.0-sentence-variation-audit.md`. It identified A1.22 lexical candidates for later content review. This preview uses F2 because the learner can assess its familiar vocabulary now; it neither repairs A1.22 nor changes any proof gate. The proposed AI spending cap remains unimplemented. Any generator, cache migration, scoring or persistence change is a separate release decision.

Validation: `node --test tests/f2-variation-pilot.test.js`, full `npm test`, and visual review at iPhone and desktop widths. A real learner judgement of the candidate sentences and actual iPhone experience remains outstanding. No production deployment is part of this pilot.

For a standalone copy that does not depend on a temporary server, run `node scripts/build-variation-preview.mjs /tmp/Zin-F2-variation-pilot.html`. The exported HTML embeds the same candidate module and omits the local development-app link; it makes no external requests.
