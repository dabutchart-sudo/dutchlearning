# iPhone Learning sign-in with an email code

**Production acceptance complete.** V6.0.5 shipped through [PR #348](https://github.com/dabutchart-sudo/dutchlearning/pull/348). The owner signed in from the existing Zin Home Screen app and confirmed that recent iPhone answers and older online history were both visible after syncing. [DAB-285](https://linear.app/dabutchart/issue/DAB-285) is Done.

The installed Home Screen app and the normal browser can have separate sign-in sessions. The preview checks that the learner can enter a code inside the installed app and keep the answers already stored on the device.

Open the HTTPS preview in Safari and use Share → Add to Home Screen. Open **Zin Code Test** from its icon. Keep the regular Zin installation. Add a test answer, request a code for the prefilled test address, and read the code in **Test inbox**. Leave the preview and return through its Home Screen icon. Enter the code, tap **Sign in**, then **Sync now**. Check that the test answer count still matches, including after closing and reopening the preview.

The preview uses an isolated origin, a simulated inbox and test answers. The production adapter requests a code for an existing account only and verifies it in the same app.

The owner passed the installed iPhone preview. In the independent Supabase project, a genuine eight-digit code was sent to the owner's Gmail inbox for a disposable test account and the same app adapter verified it against Supabase Auth. Sign-in returned the same staged user ID and the server rejected replay. The production account was checked read-only and has a single confirmed identity with existing Learning history. The production sender check is recorded below.

Candidate sync preserves the union of answers already on the phone, in the online snapshot and in the online attempt log. If the online snapshot wins, local-only answers are sent to the attempt log before the phone copy is replaced. A failed save leaves the phone copy available for retry. Tests also cover a new answer arriving during sync and an upload that must retain online-only answers. This keeps the existing revision choice and study rules. No test accessed or changed the phone's actual unsynced answers.

After production approval, record the current mail template and use the [dual code-and-link template](learning-sign-in-email-template.html) with the existing Auth sender. Verify genuine delivery through that sender before enabling the flag and refresh the PWA cache version. Keep the existing Home Screen installation, and use the existing backup or recovery path before the first real sync. Revert the email template and leave the code flag disabled if delivery fails. Keep the existing link usable for rollback.

## Production delivery check

On 2026-12-29 UTC, the dual template saved in the production Auth dashboard and remained visible after reload. The existing sender delivered the 21:41 UTC request using the original link-only email. A second request at 21:43 UTC was rejected by the sender's hourly email limit. After the sending window cleared, the 23:28 UTC email contained a rendered code and the existing production sign-in link. Delivery was verified before enabling code sign-in. The check did not sign in or change learning history.

For the first production sync, open the existing **Zin** icon, confirm V6.0.5, and open **Settings → Account & sync**. Request a new code for the email used to sign in to Zin. Read the latest code and return via the same Home Screen icon to enter it. After sign-in, tap **Sync now**, check that the Learning sync status reports success, and confirm that recent iPhone answers and online history are both present.

To restore the previous template, keep the subject `Your Magic Link` and use this body in Authentication → Emails → Magic link or OTP.

```html
<h2>Magic Link</h2>

<p>Follow this link to login:</p>
<p><a href="{{ .ConfirmationURL }}">Log In</a></p>
```
