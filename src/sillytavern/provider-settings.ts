import { INDEPENDENT_CONNECTION_ID } from './generation.ts';

/** Used in both SillyTavern's extension drawer and Pocket's Generation page. */
export function renderIndependentApiSettings(service: any, options: { onSaved?: () => void; onError?: (error: Error) => void } = {}): HTMLElement {
    const root = document.createElement('section');
    root.className = 'pocket-st-independent-api lp-card lp-settings-section';
    root.dataset.pocketIndependentApi = 'true';
    const title = document.createElement('h3'); title.textContent = 'Use a separate API (optional)';
    const description = document.createElement('p'); description.className = 'lp-copy';
    description.textContent = 'Leave this off to use your SillyTavern chat connection. To use another OpenAI-compatible provider for Pocket only, tick the box, fill in the three fields, then choose Save & test API. Your character-chat connection stays unchanged.';
    root.append(title, description);
    function field(label: string, name: string, type = 'text', hint = '') {
        const row = document.createElement('label'); row.className = 'lp-field pocket-st-field';
        const text = document.createElement('span'); text.textContent = label;
        const input = document.createElement('input'); input.name = name; input.type = type;
        input.className = type === 'checkbox' ? '' : 'text_pole lp-input';
        input.disabled = true; input.autocomplete = 'off';
        row.append(text, input);
        if (hint) { const help = document.createElement('small'); help.className = 'lp-copy'; help.textContent = hint; row.append(help); }
        root.append(row);
        return input;
    }
    const enabled = field('Use a separate API for Pocket', 'pocket_api_enabled', 'checkbox');
    const baseUrl = field('API base URL', 'pocket_api_base_url', 'url', 'Use the provider’s API address, usually ending in /v1. Do not add /chat/completions.'); baseUrl.placeholder = 'https://your-provider.example/v1';
    const key = field('API key', 'pocket_api_key', 'password', 'Paste this provider’s key. Leave blank only if your provider does not require one.'); key.maxLength = 4096;
    const model = field('Model name', 'pocket_api_model', 'text', 'Enter the exact model ID listed by your provider, not a display nickname.'); model.placeholder = 'Provider model ID';
    const remember = field('Remember API key in this browser', 'pocket_api_remember_key', 'checkbox');
    const privacy = document.createElement('p'); privacy.className = 'lp-copy';
    privacy.textContent = 'Keys stay in memory unless you choose Remember. Remembered keys are stored in this browser, separately from Pocket backups and SillyTavern chat settings. Browser storage is not encrypted; other same-origin code may access it. Leave the key blank only for a provider that needs no key.';
    root.append(privacy);
    const status = document.createElement('p'); status.className = 'lp-copy'; status.setAttribute('role', 'status');
    status.dataset.pocketApiStatus = 'true'; status.textContent = 'Loading connection…';
    const actions = document.createElement('div'); actions.className = 'lp-row-between';
    const save = document.createElement('button'); save.type = 'button'; save.className = 'menu_button lp-button'; save.textContent = 'Save API settings'; save.disabled = true;
    const test = document.createElement('button'); test.type = 'button'; test.className = 'menu_button lp-button'; test.textContent = 'Save & test API'; test.disabled = true;
    const clear = document.createElement('button'); clear.type = 'button'; clear.className = 'menu_button lp-button lp-button-quiet'; clear.textContent = 'Clear API key'; clear.disabled = true;
    actions.append(save, test, clear); root.append(actions, status);
    let touchedKey = false;
    key.addEventListener('input', () => { touchedKey = true; });
    clear.onclick = () => { key.value = ''; key.placeholder = ''; touchedKey = true; status.textContent = 'Key will be cleared when you save.'; };
    const setBusy = (busy: boolean) => { for (const control of [enabled, baseUrl, key, model, remember, save, test, clear]) control.disabled = busy; };
    async function persist(runTest: boolean) {
        setBusy(true); status.textContent = runTest ? 'Saving and testing…' : 'Saving…';
        try {
            await service.configure({ enabled: enabled.checked, baseUrl: baseUrl.value, model: model.value, rememberKey: remember.checked, ...(touchedKey ? { apiKey: key.value } : {}) });
            key.value = ''; touchedKey = false;
            const current = await service.getConfig(); key.placeholder = current.keyPresent ? 'Key is set (leave unchanged)' : 'Optional for keyless local providers';
            options.onSaved?.();
            if (runTest) {
                const reply = await service.quiet({ connection_id: INDEPENDENT_CONNECTION_ID, messages: [{ role: 'user', content: 'Reply with OK.' }], parameters: { max_tokens: 64, temperature: 0 } });
                status.textContent = `Connection succeeded · ${model.value} · ${String(reply.content || '').slice(0, 80)}`;
            } else status.textContent = enabled.checked ? 'Saved. Pocket now defaults to this independent provider.' : 'Saved. Pocket defaults to SillyTavern’s chat connection.';
        } catch (error) {
            const failure = error instanceof Error ? error : new Error(String(error));
            status.textContent = failure.message; options.onError?.(failure);
        } finally { setBusy(false); }
    }
    save.onclick = () => { void persist(false); };
    test.onclick = () => { void persist(true); };
    void service.getConfig().then((config: any) => {
        enabled.checked = config.enabled; baseUrl.value = config.baseUrl; model.value = config.model; remember.checked = config.rememberKey;
        key.placeholder = config.keyPresent ? 'Key is set (leave unchanged)' : 'Optional for keyless local providers';
        status.textContent = config.enabled ? 'Independent API is enabled.' : 'Using SillyTavern’s chat connection.';
        setBusy(false);
    }).catch((error: unknown) => {
        status.textContent = error instanceof Error ? error.message : String(error);
    });
    return root;
}
