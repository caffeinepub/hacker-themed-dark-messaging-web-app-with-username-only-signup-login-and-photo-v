# Specification

## Summary
**Goal:** Build a hacker-themed dark 1:1 messaging web app with ultra-simple username-only signup/login and support for text, photo, and voice messages with backend persistence.

**Planned changes:**
- Add username-only signup and login flows (no passwords), with persistent local session and logout.
- Implement inbox and 1:1 conversations created/opened by entering a recipient username, with clear errors when users don’t exist.
- Persist text messages in the Motoko canister and load them on refresh/re-login.
- Add photo messages: client-side type/size validation, upload to backend, and inline rendering in threads.
- Add voice messages: in-browser recording (mic permission) and/or audio upload with type/size validation and in-thread playback UI.
- Apply a cohesive hacker-themed dark UI with consistently super-rounded components, English-only text, and clear loading/empty/error states.
- Enforce backend integrity rules: username validation, duplicate prevention, and sender authenticity (no spoofing), with frontend-consumable error responses.

**User-visible outcome:** Users can sign up and log in using only a username, start 1:1 chats by entering another username, and send/receive persistent text, photo, and voice messages in a dark hacker-themed, super-rounded interface.
