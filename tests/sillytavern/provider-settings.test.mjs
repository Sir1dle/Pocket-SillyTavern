import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
let renderIndependentApiSettings;
try { ({ renderIndependentApiSettings } = await import('../../src/sillytavern/provider-settings.ts')); }
catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }

test('independent API section exposes optional URL, masked key and model fields without automatically generating', async () => {
    assert.equal(typeof renderIndependentApiSettings, 'function', 'Separate independent API section is missing');
    const dom = new JSDOM('<!doctype html><body></body>');
    const previous = globalThis.document; globalThis.document = dom.window.document;
    let generations = 0;
    const saved = [];
    const service = { getConfig: async () => ({ enabled: false, baseUrl: '', model: '', keyPresent: false, rememberKey: false }), configure: async value => saved.push(value), quiet: async () => { generations++; return { content: 'OK' }; } };
    try {
        const root = renderIndependentApiSettings(service);
        dom.window.document.body.append(root);
        await new Promise(resolve => setTimeout(resolve, 0));
        assert.equal(root.querySelector('[name="pocket_api_base_url"]').type, 'url');
        assert.equal(root.querySelector('[name="pocket_api_key"]').type, 'password');
        assert.ok(root.querySelector('[name="pocket_api_model"]'));
        assert.equal(root.querySelector('[name="pocket_api_enabled"]').checked, false);
        assert.equal(generations, 0);
        assert.equal(saved.length, 0);
    } finally { globalThis.document = previous; dom.window.close(); }
});
