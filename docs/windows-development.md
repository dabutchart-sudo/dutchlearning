# Windows development on the ROG Ally

Work from `C:\Users\bd528\Documents\dutchlearning-windows-dev` on the `codex/windows-dev-migration` branch. Keep PRs #307 and #308 draft and unmerged. Use `npm.cmd test` in PowerShell; `npm test` may select the blocked npm.ps1 shim. Do not loosen the system execution policy. The CRLF regression in listening-dictation.test.js is fixed on this branch and was reproduced with 741/742 before, 742/742 after in a disposable CRLF checkout.

## Start and stop

For the **full local Zin shell**, double-click `Start-Zin-Dev.bat`. It runs `preview\serve-safe-dev.py` on `http://127.0.0.1:8771/`. Leave the command window open; close it with Ctrl+C. This server binds only localhost, disables service workers, provides two synthetic cards and empty review history, rewrites the Flashcard configuration to a local fixture, blocks all HTTP writes, and sets a browser Content Security Policy that prevents connections to production databases and paid services. It is for UI and navigation checks, not real study or persistence checks. Cards ratings will fail safely because writes are blocked.

Keep the existing `Start-Zin.bat` in the sibling `C:\Users\bd528\Documents\dutchlearning` checkout for the isolated approval preview on port 8770. It should still open `/preview/flashcard-example-trial.html`. The two launchers use different ports. Do not open the actual GitHub Pages URL while checking the synthetic development copy.

## Verify

Run `npm.cmd test` and expect 742 passing tests. In the browser at port 8771, confirm the visible Development label, Home/Learn/Tests/Progress navigation and the synthetic Cards. At port 8770, confirm Approved pair, Needs review and Card edited states in the isolated preview. The 8771 server must not fetch from Supabase or OpenAI; check DevTools Network if needed. Do not rate real cards or run real generation for migration testing.

If port 8771 is in use, close the earlier server with Ctrl+C. If the preview is blank, confirm you started the launcher from this branch and that Python is installed (`py -3 --version`). If the browser shows an old PWA, close existing Zin tabs, clear site data **only for localhost**, then reopen. Never clear the GitHub Pages origin or its learning history.

## MacBook preservation and cleanup gate

Use [the explicit MacBook inventory](macbook-cleanup-inventory.md). The **v2** private archive contains the full Git metadata, including the seven-entry stash reflog; the earlier v1 bundle alone does not. The owner transferred v2 to the Ally and ran `py tools\verify-mac-migration-archive.py` there. The checksum, 20 modified files, eight untracked source files, seven stashes and ten unpublished branch histories passed recovery verification on 21 December 2026. A separate Library copy is retained. Do not apply this history to the active development branch or remove the MacBook's dirty checkout and stashes until the unpublished work has a documented disposition. No MacBook cleanup was performed.
