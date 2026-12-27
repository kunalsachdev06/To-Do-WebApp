# To-Do WebApp
Static, browser-local task manager. Open index.html through an HTTPS host or a local development server. No API keys, server, or database required.
- Create or sign into a device-local profile; use an app-specific passphrase, not an important password.
- Task creation, priority, due dates, completion, filter, reordering, delete, clear completed, and browser-local persistence.
- The local passphrase verifier uses Web Crypto PBKDF2 with a random salt. Browser storage is not a secure vault or server authentication boundary; profiles are not synced.
- Previous shared task data is not deleted or automatically assigned to a user. A profile can explicitly copy the previous list if it belongs to them.
