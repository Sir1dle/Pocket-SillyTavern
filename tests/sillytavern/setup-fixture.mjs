import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
const require = createRequire(new URL('../../package.json', import.meta.url));
const { JSDOM } = require('jsdom');
const { IDBFactory } = require('fake-indexeddb');

/** Exercise the real Pocket bundle and setup button with an isolated native-context fixture. */
export async function inspectSetup(root, { exercise = false, exerciseConnection = false } = {}) {
    const dom = new JSDOM('<!doctype html><html><head></head><body><div id="extensions_settings"></div><form id="send_form"><div id="extensionsMenu"></div><textarea id="send_textarea">Keep this draft</textarea><button id="send_but" type="button">Send</button></form><div id="chat"><div class="mes" mesid="0"><div class="mes_text">Fixture scene</div></div></div></body></html>', { url: 'http://localhost:8093', pretendToBeVisual: true });
    const keys = ['window', 'document', 'Element', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement', 'HTMLImageElement', 'HTMLDialogElement', 'HTMLButtonElement', 'HTMLCanvasElement', 'Node', 'MutationObserver', 'DOMParser', 'DOMException', 'Event', 'MouseEvent', 'Image', 'Option', 'FileReader', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'];
    const saved = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    for (const key of keys) {
        const value = dom.window[key];
        Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: ['getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'].includes(key) ? value.bind(dom.window) : value });
    }
    dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    const errors = [], requests = [], bus = new Map();
    dom.window.addEventListener('error', event => { errors.push(event.error?.message || event.message); event.preventDefault(); });
    const events = { CHAT_CHANGED: 'chat_changed', PERSONA_CHANGED: 'persona_changed', WORLD_INFO_ACTIVATED: 'world_info', GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', MESSAGE_SENT: 'message_sent', MESSAGE_RECEIVED: 'message_received', MESSAGE_EDITED: 'message_edited', MESSAGE_SWIPED: 'message_swiped' };
    const ctx = {
        characterId: 0, characters: [{ avatar: 'Alice.png', name: 'Alice', chat: 'setup-fixture', data: { description: 'Fixture pilot', first_mes: 'Fixture scene', extensions: {} } }],
        chat: [{ name: 'Alice', mes: 'Fixture scene', is_user: false, is_system: false, send_date: '2026-12-13 12:00' }], chatMetadata: {}, name1: 'Reader', name2: 'Alice', userAvatar: 'reader.png',
        getCurrentChatId: () => 'setup-fixture', getThumbnailUrl: (_type, file) => '/thumbnail?file=' + encodeURIComponent(file), getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
        powerUserSettings: { personas: { 'reader.png': 'Reader' }, persona_descriptions: { 'reader.png': { description: 'Fixture traveler' } } },
        mainApi: 'openai', onlineStatus: 'no_connection', chatCompletionSettings: { chat_completion_source: 'custom', custom_url: 'https://host-fixture.invalid/v1', custom_model: 'host-fixture' }, getChatCompletionModel: () => 'host-fixture',
        generateRawData: async () => { throw new Error('Setup must not generate automatically'); }, saveChat: async () => {}, addOneMessage() {}, updateMessageBlock() {}, registerMacro() {}, unregisterMacro() {}, registerFunctionTool() {}, unregisterFunctionTool() {},
        eventTypes: events, eventSource: { on(name, fn) { if (!bus.has(name)) bus.set(name, new Set()); bus.get(name).add(fn); }, removeListener(name, fn) { bus.get(name)?.delete(fn); } },
    };
    const before = JSON.stringify(ctx.chatCompletionSettings);
    const findButton = (labels, parent = document) => [...parent.querySelectorAll('button')].find(button => labels.includes(button.textContent.trim()));
    async function waitFor(predicate, label) {
        for (let i = 0; i < 100; i++) { const value = predicate(); if (value) return value; await new Promise(resolve => setTimeout(resolve, 20)); }
        throw new Error('Fixture did not reach ' + label);
    }
    let runtime;
    try {
        const module = await import(pathToFileURL(path.join(root, 'dist/sillytavern.js')).href + '?setup-fixture=' + randomUUID());
        runtime = await module.setupSillyTavern({ getContext: () => ctx, indexedDB: new IDBFactory(), databaseName: 'pocket-setup-' + randomUUID(), fetch: async (url, init) => { requests.push({ url, body: init?.body ? JSON.parse(init.body) : null }); if (exerciseConnection) return Response.json({ choices: [{ message: { content: 'OK — labelled setup fixture' }, finish_reason: 'stop' }] }); throw new Error('Setup must not send a provider request'); } });
        await runtime.request({ type: 'lumiphone:set_enabled', enabled: true, requestId: 'fixture-enable' });
        document.querySelector('.lumiphone-launcher')?.click();
        const nativeDrawer = document.querySelector('[data-pocket-drawer-id]');
        if (!nativeDrawer) throw new Error('The native Pocket extension drawer is missing');
        nativeDrawer.open = true;
        nativeDrawer.dispatchEvent(new dom.window.Event('toggle'));
        const roleplay = await waitFor(() => nativeDrawer.querySelector('[aria-label="Open Roleplay"]'), 'the native Roleplay section');
        roleplay.click();
        const setup = await waitFor(() => findButton(['Set up Pocket'], nativeDrawer), 'the persistent Set up Pocket button');
        const buttonLabel = setup.textContent.trim();
        setup.click();
        await new Promise(resolve => setTimeout(resolve, 30));
        const dialog = document.querySelector('dialog.pocket-st-modal');
        if (!dialog) throw new Error('Clicking the setup button did not open a dialog');
        const computed = dom.window.getComputedStyle(dialog);
        const result = { fixtureOnly: true, buttonLabel, dialogOpened: dialog.open, background: computed.backgroundColor, color: computed.color, colorScheme: computed.colorScheme, text: dialog.textContent.replace(/\s+/g, ' ').trim(), stages: [...dialog.querySelectorAll('[data-setup-stage] h2')].map(node => node.textContent), errors, providerRequestCount: requests.length, draftPreserved: document.querySelector('#send_textarea').value === 'Keep this draft', nativeConnectionUnchanged: JSON.stringify(ctx.chatCompletionSettings) === before };
        result.apiFields = [...dialog.querySelectorAll('input[name^="pocket_api"]')].map(input => ({ name: input.name, type: input.type, disabled: input.disabled }));
        result.automaticProviderRequests = requests.length;
        if (exerciseConnection) {
            const form = dialog.querySelector('[data-pocket-independent-api]');
            if (form) {
                await waitFor(() => !form.querySelector('[name="pocket_api_model"]').disabled, 'editable API settings');
                const input = (name, value) => { const field = form.querySelector('[name="' + name + '"]'); field.value = value; field.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
                form.querySelector('[name="pocket_api_enabled"]').checked = true;
                input('pocket_api_base_url', 'https://setup-provider-fixture.invalid/v1');
                input('pocket_api_model', 'setup-fixture-model');
                input('pocket_api_key', 'setup-fixture-only-key');
                findButton(['Save API settings', 'Save connection'], form).click();
                await waitFor(() => /Saved\./.test(form.querySelector('[data-pocket-api-status]').textContent), 'saved API settings');
                result.savedConfig = await runtime.generation.getConfig();
                result.saveSentNoProviderRequest = requests.length === 0;
                findButton(['Save & test API', 'Save & test connection'], form).click();
                await waitFor(() => /Connection succeeded|Connected\./.test(form.querySelector('[data-pocket-api-status]').textContent), 'explicit connection test');
                result.connectionTestStatus = form.querySelector('[data-pocket-api-status]').textContent;
                result.apiFormStayedAttached = form.isConnected;
                result.providerRequestCount = requests.length;
                result.testDestination = requests[0]?.body?.custom_url;
                result.testModel = requests[0]?.body?.model;
                result.independentKeyUsed = JSON.parse(requests[0]?.body?.custom_include_headers || '{}').Authorization === 'Bearer setup-fixture-only-key';
                result.nativeConnectionUnchanged = JSON.stringify(ctx.chatCompletionSettings) === before;
            }
        }
        if (exercise) {
            findButton(['Customize phone owner', 'Customize'], dialog)?.click();
            await new Promise(resolve => setTimeout(resolve, 20));
            result.ownerEditorVisible = Boolean(dialog.querySelector('textarea'));
            result.ownerEditorBackground = dom.window.getComputedStyle(dialog).backgroundColor;
            findButton(['← Back to setup'], dialog)?.click();
            await new Promise(resolve => setTimeout(resolve, 20));
            result.returnedToSetup = dialog.querySelectorAll('[data-setup-stage]').length === 4;
            findButton(['Not now'], dialog)?.click();
            await new Promise(resolve => setTimeout(resolve, 30));
            result.dismissed = !document.querySelector('dialog.pocket-st-modal');
            const reopen = await waitFor(() => findButton(['Set up Pocket'], nativeDrawer), 'the persistent setup button after dismissal');
            reopen.click();
            await new Promise(resolve => setTimeout(resolve, 30));
            result.reopened = Boolean(document.querySelector('dialog.pocket-st-modal'));
        }
        return result;
    } finally {
        try { await runtime?.destroy(); } catch (error) { errors.push('Teardown: ' + error.message); runtime?.frontend.destroy(); runtime?.generation.destroy(); await runtime?.storage.close(); } finally {
            dom.window.close();
            for (const [key, descriptor] of saved) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
        }
    }
}
