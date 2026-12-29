# iPhone Learning sign-in with an email code

The installed Home Screen app and the normal browser can have separate sign-in sessions. The preview checks that the learner can enter a code inside the installed app and keep the answers already stored on the device.

Open the HTTPS preview in Safari and use Share → Add to Home Screen. Open **Zin Code Test** from its icon. Keep the regular Zin installation. Add a test answer, request a code for the prefilled test address, and read the code in **Test inbox**. Leave the preview and return through its Home Screen icon. Enter the code, tap **Sign in**, then **Sync now**. Check that the test answer count still matches, including after closing and reopening the preview.

The preview uses an isolated origin, a simulated inbox and test answers. It cannot read the real Learning account, write real history or send email. The draft production adapter requests a code for an existing account only and verifies it in the same app. The production flag stays off.

The owner passed the installed iPhone preview. In the independent Supabase project, a genuine eight-digit code was sent to the owner's Gmail inbox for a disposable test account and the same app adapter verified it against Supabase Auth. Sign-in returned the same staged user ID and the server rejected replay. The production account was checked read-only and has a single confirmed identity with existing Learning history. The test used Gmail delivery. The final Supabase production template and sender remain a release check.

Candidate sync preserves the union of answers already on the phone, in the online snapshot and in the online attempt log. If the online snapshot wins, local-only answers are sent to the attempt log before the phone copy is replaced. A failed save leaves the phone copy available for retry. Tests also cover a new answer arriving during sync and an upload that must retain online-only answers. This keeps the existing revision choice and study rules. No test accessed or changed the phone's actual unsynced answers.

After production approval, record the current mail template and use the [dual code-and-link template](learning-sign-in-email-template.html) with the existing Auth sender. Verify genuine delivery through that sender before enabling the flag and refresh the PWA cache version. Keep the existing Home Screen installation, and use the existing backup or recovery path before the first real sync. Revert the email template and leave the code flag disabled if delivery fails. Keep the existing link usable for rollback.
