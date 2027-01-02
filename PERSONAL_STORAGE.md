# Student-owned worksheet storage

This release enables **Google Drive only** on `/account`, as requested. A Google account can use Gmail, a school email or another address linked to Google. Microsoft support remains inactive for a future release. The app saves directly into the student's private Google app folder and keeps a separate local worksheet cache. There is no OceanHub student database, no email/password collection by OceanHub and no Firebase dependency.

## Required activation

The Google OAuth web client is configured for `https://atollingo.com` and `https://www.atollingo.com` in the dedicated `atollingo-student-storage` project. The owner approved the registration and Drive API terms. The Drive API is enabled, the external app is in production, and only non-sensitive `openid`, `userinfo.email` and `drive.appdata` scopes are configured. The project billing page confirms **no billing account is linked**. No paid trial or subscription was activated. Stay within Google's no-cost Standard tier; quota failures must retain local work instead of enabling billing.

`personal-storage.config.json` contains the public Google client ID and an empty Microsoft client ID. The production guard requires valid Google configuration and keeps Microsoft disabled. No client secret is used or stored. The instructions below document Google administration and the deferred Microsoft option. Real live consent, upload and separate-session recovery still need to be checked as part of deployment.

### Google

1. In the site owner's Google Cloud project, enable the Google Drive API. Configure the OAuth consent screen for Atollingo, with the site's privacy URL `https://atollingo.com/about-our-content`.
2. Create a Web application OAuth client. Register JavaScript origins `https://atollingo.com` and `https://www.atollingo.com`; add the localhost development origin only in a test client.
3. Permit only `openid`, `https://www.googleapis.com/auth/userinfo.email` and `https://www.googleapis.com/auth/drive.appdata`. No Gmail or full-Drive permissions are needed.
4. Copy the public `...apps.googleusercontent.com` client ID into `googleClientId`. Do not put a client secret in this repository. Complete the provider's consent/publishing requirements for the intended student audience; a testing-only consent application limits who can sign in.

Google Identity Services opens Google's account chooser from a student click. The browser confirms the verified account identity from Google's userinfo endpoint, then uses Drive's private `appDataFolder`. Access tokens expire; the UI asks the student to reconnect while retaining device copies.

### Microsoft (deferred; not enabled in this release)

1. Register an Atollingo SPA application in the site owner's Microsoft Entra tenant. Choose the intended audience including personal Microsoft accounts and work/school accounts if offered to those students.
2. Add SPA redirect URIs `https://atollingo.com/storage-callback.html` and `https://www.atollingo.com/storage-callback.html`. The page runs only the official MSAL v5 redirect bridge; serve it without COOP headers that isolate it from the main tab.
3. Configure delegated Microsoft Graph permission `Files.ReadWrite.AppFolder`. Do not request application-wide or full-files permissions. School administrators may need to allow the app under their tenant policies; some accounts may have no provisioned OneDrive or storage entitlement.
4. Copy the public Application (client) ID into `microsoftClientId`. No client secret is used by this SPA.

MSAL Browser handles Microsoft's OAuth code/PKCE flow and tab-session token cache. The Graph API uses `/me/drive/special/approot`. The app does not access inboxes or unrelated files. Sign-out clears the app's tab session and MSAL account cache without logging the student out of other Microsoft/Google apps.

Official references: [Google app data](https://developers.google.com/workspace/drive/api/guides/appdata), [Google token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [OneDrive app folders](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder), [MSAL redirect bridge](https://learn.microsoft.com/en-us/entra/msal/javascript/browser/redirect-bridge).

## Existing progress and isolation

- Original Guest and learner UUID keys (`atollingo_worksheet_progress_v1:<learner>`) and all 130 worksheet IDs/versions remain unchanged. Signing in does not claim any browser learner's work automatically.
- `/account` shows the existing learners and worksheet counts. A checkbox confirms the selected work belongs to the student and should be copied into the displayed account. Original browser data and other children are kept unchanged.
- Copying first saves an untouched browser recovery snapshot and a pending cloud-history copy. Failed/offline uploads retain that pending copy and retry it on sync.
- Connected cache keys include provider and provider account ID: `atollingo_worksheet_progress_v1:storage:<provider>:<id>`. Matching email strings across Google and Microsoft do not merge accounts. Students must choose the same provider/account on another device.
- Local saves happen first. Device saves and confirmed provider saves have distinct status messages. Reconnect, refocus, return online, or use Sync now to retry. The visible worksheet page polls while connected once a minute.
- Sign-out retains local cached worksheets and original browser learners. Shared-device users should sign out and protect their browser profile. OAuth access tokens are held in tab-session storage, outside local worksheet caches and backups. Closing a tab ends this app session; duplicated tabs can inherit a browser's copy of session storage.
- This feature syncs only the 130 hub online worksheets. Other learning activities, classes, family profiles, parent and teacher data and external linked apps remain device-only.

## Concurrent devices and backups

Each tab/page session that uploads changes creates a unique `atollingo-current-<UUID>.json` snapshot, then updates only its own snapshot. It never overwrites or deletes another session's file. All current snapshots are merged when syncing; newer worksheet attempts are displayed, with maximum historical best score and check count retained. Equal timestamps use the current snapshot order. Wrong answers deliberately cleared during a retry stay cleared because whole attempts, not individual answer fields, are selected.

Before a newer remote attempt replaces local answers, the old local book is archived under a content-hash filename. Copied source books are also archived. Backups from `/account` include current merged work and these history files. Raw local Guest/learner copies remain available independently. Browser transfer helpers validate the complete book and create a pre-import recovery copy. Invalid files, denied permission, expired tokens, quota problems or network errors report failure and leave device copies intact.

Snapshot/history files remain in the student's app folder; provider storage quotas apply. They accumulate across sessions because automatic deletion could remove preserved attempts. Download a full storage backup before managing/removing provider data. The current safety cap is 10,000 listed files; exceeding it blocks sync rather than silently ignoring work. A later maintenance feature can compact snapshots with explicit recovery/export controls. Wall-clock timestamps choose the displayed attempt, so a badly set device clock may affect which draft is shown; preserved originals remain in history files.

## Validation and launch

Run `npm ci`, `npm run build`, `node --test tests/*.test.mjs`, and ESLint for the changed files. The prebuild script copies the official, pinned MSAL redirect bridge from the npm package into the generated public asset; it is not a third-party CDN script. Google sign-in loads Google's official Identity Services script only when configured.

Tests use provider API fixtures with separate account tokens/storage contexts; they cover Google and Microsoft app-folder requests, two-device resume, account isolation, all original worksheet results, concurrent snapshots, offline retry, conflict archives, invalid cloud content, quota/storage failures and token-origin protections. Tests do not prove that Google/Microsoft registrations, consent settings or real account access are configured. Complete real OAuth consent, upload/reload from two browsers, disconnect/reconnect, and verify existing Guest/learner copies before production rollout.

No new paid Cloudflare resources are required. The deployed root/www custom-domain routes remain unchanged. Firebase setup is unnecessary for this design.
