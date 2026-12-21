# Windows development on the ROG Ally

Work from `C:\Users\bd528\Documents\dutchlearning`. Keep PR #307 unmerged. Use `npm.cmd test` in PowerShell; `npm test` may select the blocked npm.ps1 shim. Do not loosen the system execution policy. The CRLF regression in listening-dictation.test.js is fixed on this branch and was reproduced with 741/742 before, 742/742 after in a disposable CRLF checkout.

## Start and stop

For the **full local Zin shell**, double-click `Start-Zin-Dev.bat`. It runs `preview\serve-safe-dev.py` on `http://127.0.0.1:8771/`. Leave the command window open; close it with Ctrl+C. This server binds only localhost, disables service workers, provides two synthetic cards and empty review history, rewrites the Flashcard configuration to a local fixture, blocks all HTTP writes, and sets a browser Content Security Policy that prevents connections to production databases and paid services. It is for UI and navigation checks, not real study or persistence checks. Cards ratings will fail safely because writes are blocked.

Keep the existing `Start-Zin.bat` for the isolated approval preview on port 8770. It should still open `/preview/flashcard-example-trial.html`. The two launchers use different ports. Do not open the actual GitHub Pages URL while checking the synthetic development copy.

## Verify

Run `npm.cmd test` and expect 742 passing tests. In the browser at port 8771, confirm the visible Development label, Home/Learn/Tests/Progress navigation and the synthetic Cards. At port 8770, confirm Approved pair, Needs review and Card edited states in the isolated preview. The 8771 server must not fetch from Supabase or OpenAI; check DevTools Network if needed. Do not rate real cards or run real generation for migration testing.

If port 8771 is in use, close the earlier server with Ctrl+C. If the preview is blank, confirm you started the launcher from this branch and that Python is installed (`py -3 --version`). If the browser shows an old PWA, close existing Zin tabs, clear site data **only for localhost**, then reopen. Never clear the GitHub Pages origin or its learning history.

## MacBook retirement gate

The MacBook checkout and its seven stashes are not part of the Windows clone. A private archive `zin-mac-archive-20261221.zip` holds all Git refs including stashes, the dirty main-tree patch and non-ephemeral untracked source. The three MacBook worktree commits match GitHub branch heads and their working trees were clean. Do not delete the MacBook repository or worktrees until the archive is downloaded and recovery-tested on the Ally. The untracked `supabase/.temp` and `.DS_Store` were excluded as generated metadata. No MacBook cleanup was performed.
