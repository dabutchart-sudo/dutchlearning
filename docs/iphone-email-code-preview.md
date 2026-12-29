# iPhone Learning sign-in with an email code

The installed Home Screen app and the normal browser can have separate sign-in sessions. The preview checks that the learner can enter a code inside the installed app and keep the answers already stored on the device.

Open the HTTPS preview in Safari and use Share → Add to Home Screen. Open **Zin Code Test** from its icon. Keep the regular Zin installation. Add a test answer, request a code for the prefilled test address, and read the code in **Test inbox**. Leave the preview and return through its Home Screen icon. Enter the code, tap **Sign in**, then **Sync now**. Check that the test answer count still matches, including after closing and reopening the preview.

The preview uses an isolated origin, a simulated inbox and test answers. It cannot read the real Learning account, write real history or send email. The draft production adapter requests a code for an existing account only and verifies it in the same app. The existing Learning sync code runs after sign-in and is unchanged. The production flag stays off.

Before a production release, configure the existing Supabase email flow to include the OTP while preserving the link for clients that still use it. Verify real delivery and code entry against a disposable account and confirm the existing-user and recovery paths before enabling the flag. Retain the code-entry module in the release’s offline asset list. Never remove and reinstall the genuine phone PWA as part of this check.
