# Pocket for SillyTavern

This fork preserves Pocket's existing handset, apps, domain logic and `lumiphone` data namespace. A native browser host adapter replaces Lumiverse Spindle. It does not modify SillyTavern core files or the roleplay model connection.

## Install
1. SillyTavern → Extensions → Install extension.
2. Paste `https://github.com/Sir1dle/Pocket-SillyTavern` and install.
3. Reload. Open **Extensions → Pocket**, or use the Pocket action beside the chat composer. Open a character/chat for Roleplay, or choose Freeform.

The checked-in `dist/sillytavern.js` is ready to load; users do not need Node, Bun or a build step. For manual installation, copy `manifest.json` and the `dist/` directory into `public/scripts/extensions/third-party/Pocket-SillyTavern/`.

## Optional independent API
Open **Extensions → Pocket — Independent API**. Set **API base URL**, **API key**, and **Model**, save, then enable the independent connection. Use an OpenAI-compatible base URL such as `https://provider.example/v1`, not a complete `/chat/completions` endpoint. Otherwise Pocket uses your current SillyTavern chat connection. Explicit Pocket connection selections take precedence.

The independent connection uses only its own URL/key/model through SillyTavern's native custom-provider proxy. It does not overwrite or borrow your chat provider's credentials. A missing/invalid independent configuration fails rather than silently falling back. **Remember key** is opt-in; the saved key is in a separate browser IndexedDB secrets store, not phone exports or extension settings. Same-origin extensions can access browser storage: this is separation, not encrypted vault storage.

## Native integration and boundaries
- Character cards, current personas, one-to-one/group chat scope, native messages, lorebooks, gallery portraits and uploads use SillyTavern APIs.
- Pocket phone/session data uses account-scoped IndexedDB. Clearing browser site data removes it; use Pocket's export tools to back it up.
- Lumiverse-only Swarm Studio, image-generation connections, SpotifyControls macros and push services are not supplied by this port. Uploaded images and built-in wallpapers remain available. Community apps that need these external integrations require their corresponding native adapters; text-only Pocket apps use the selected text connection.
- Roleplay uses the open native chat. Freeform remains separate from your character-card chat.

## Developers
`npm ci --ignore-scripts` then `npm run verify:st`. The build bundles the original Pocket backend in a host-scoped factory and the original UI in one browser ESM file. Native adapter tests use explicitly labelled provider fixtures; they are not claims of paid-provider success.
