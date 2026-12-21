# MacBook legacy development inventory and recovery gate

Checkpoint: 21 December 2026. This is a preservation record for the move to the Windows ROG Ally. It authorises no deletion, merge, deployment or production data change.

## Verified inventory

| Item | MacBook state | GitHub comparison | Preservation |
| --- | --- | --- | --- |
| Main checkout `/Users/deanbutchart/Documents/dutchlearning` | `codex/listening-text-fallback` at `44312f6`; 20 modified tracked and eight non-ephemeral untracked source/document/test files | Head commit is reachable from a current GitHub head, but the working-tree changes are not published | Binary patch and untracked-source tar in private archive |
| Seven named stashes | `docs/refresh-141-state`, `feature/question-type-gallery`, `fix/unmirror-english-face`, `fix/menu-polish`, `fix/flashcard-listen-ios`, `feature/always-increment-release-version`, `feature/dab-83-flashcard-verification-support` | Stash reflog is local metadata; a branch name on GitHub does not preserve it | Complete `.git` tar, including reflog and objects |
| `~/.codex/worktrees/compact-flashcard-summary/dutchlearning` | Clean at `54d5ff2` | Matches `origin/codex/record-v51199-release` | Bundle and GitHub |
| `~/.codex/worktrees/f2-retention-recovery/dutchlearning` | Clean at `3b575d9` | Matches `origin/codex/v6.0.0-release-record` | Bundle and GitHub |
| `~/.codex/worktrees/question-gallery-pr/dutchlearning` | Clean at `856222b` | Matches `origin/codex/question-gallery-pr` | Bundle and GitHub |

A fresh fetch of GitHub heads into a disposable checkout showed 11 unique commits on ten Mac local branch histories that are not reachable from current GitHub branch heads. All are included in the Git bundle and complete Git metadata. These branches are `codex/dab-191-speaking-loop`, `codex/direct-course-actions`, `codex/phone-validation-302-303`, `codex/speaking-later-review`, `feature/a1-17-20-capability-gaps`, `feature/a1-21-22-place-directions`, `feature/a1-23-24-requests-connectors`, `feature/a1-25-26-consolidation-checkpoint`, `feature/conversation-product-direction`, and `fix/flashcard-rating-hit-target`. Preserve these even if a similarly named remote branch exists; several other local branch names are absent remotely but their commits are reachable through different remote branches.

The private `zin-mac-archive-20261221-v2.zip` is 6,326,282 bytes with SHA-256 `7e02756cb1a9f51731c3b05c6eda2119072e99a2b7496aaa264bca0bf3681ced`. It contains `all-local-refs.bundle`, `mac-git-complete.tar.gz`, `main-working-tree.patch`, `untracked-source.tar.gz` and a README. The earlier archive without the complete Git metadata does **not** preserve the seven-entry stash reflog and must not be used as the sole backup.

## Recovery demonstrated

From the attached v2 archive, a disposable clone of the bundle checked out `44312f6`, applied the binary patch cleanly, and extracted the untracked tar. Its status matched the 20 modified tracked files and eight untracked source files. Extracting the complete `.git` tar to a separate temporary directory yielded all seven `git stash list` entries. `git bundle verify` succeeded. The three clean worktree heads match GitHub. Do not overlay the archived Mac `.git` directory onto the active Windows repository; its worktree paths refer to the Mac.

The archive excludes `.DS_Store` and `supabase/.temp/`, which are local incidental files. Their contents were not promoted as source or used as the basis for a deletion decision.

## Cleanup gate

1. Keep the Mac checkout, `.git`, stashes and three worktrees intact now.
2. Transfer the verified v2 archive to durable storage accessible from the Ally and check the SHA-256 there. Treat it as private repository history.
3. From the Windows migration worktree, place the private v2 ZIP in the Ally’s Downloads folder through a private transfer and run `py tools\verify-mac-migration-archive.py "$env:USERPROFILE\Downloads\zin-mac-archive-20261221-v2.zip"` in PowerShell. The script verifies the checksum, restores the source in a disposable temporary checkout, checks ten branch histories and seven stashes, then removes only its temporary recovery directory. Keep a second durable copy of the ZIP.
4. Keep the script’s PASS output with the migration record. Its disposable recovery checkout is separate from main and PR #307; do not apply archived changes to either active branch.
5. Decide which unpublished changes merit new isolated branches or draft PRs. Record their disposition in GitHub/Linear before deletion.
6. Only after the Ally recovery check and a second durable copy are confirmed may the three **clean, GitHub-matching** Mac worktree directories be removed using `git worktree remove` from the Mac repository. The dirty main checkout, stashes, and Mac `.git` remain retained until each unpublished change and branch has a documented disposition. No removal has been performed.

Windows development itself is verified: `npm.cmd test` passed 742/742 on the Ally and the localhost-only port 8771 Home and synthetic Cards views opened. The preview remains on port 8770. PRs #307 and #308 remain draft/unmerged; the production database and learner history are untouched.

## Ally acceptance — 21 December 2026

The owner ran the verifier on the ROG Ally at PR #308 head `810f181`. It reported the expected SHA-256, 20 modified tracked files and eight untracked source files recovered, all seven named stashes recovered from separate Git metadata, and the ten unpublished branch histories present in the bundle. No active checkout changed. The full local Zin shell had already passed 742/742 Windows tests and opened Home and synthetic Cards at localhost port 8771; the port 8770 approval preview remains available. GitHub Tests workflow `50880968637` passed on head `810f181`.

The private v2 archive now has a verified Ally copy and an owner-attached Library copy. No Mac development files have been removed. Future cleanup remains a separate, deliberate task after each unpublished branch and dirty change has a documented disposition.
