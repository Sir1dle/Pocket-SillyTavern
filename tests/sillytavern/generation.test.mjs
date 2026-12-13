import test from 'node:test';
import assert from 'node:assert/strict';
let createGenerationService;
try { ({ createGenerationService } = await import('../../src/sillytavern/generation.ts')); }
catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }

function memoryStorage() {
    const files = new Map(), secrets = new Map();
    return { files, secrets, getJson: async (name, options = {}) => structuredClone(files.get(name) ?? options.fallback), setJson: async (name, value) => files.set(name, structuredClone(value)), getSecret: async name => secrets.get(name) || '', setSecret: async (name, value) => value ? secrets.set(name, value) : secrets.delete(name) };
}

test('independent Pocket API uses only its own URL, key and model without changing the chat connection', async () => {
    assert.equal(typeof createGenerationService, 'function', 'Independent Pocket provider has not been implemented');
    const storage = memoryStorage();
    const hostSettings = { chat_completion_source: 'openai', openai_model: 'host-model' };
    const requests = [];
    const context = { mainApi: 'openai', chatCompletionSettings: hostSettings, getChatCompletionModel: () => 'host-model', getRequestHeaders: () => ({ 'Content-Type': 'application/json', 'X-CSRF-Token': 'fixture-csrf' }), generateRawData: () => assert.fail('Independent mode must not use the character-card provider') };
    const service = createGenerationService({ getContext: () => context, storage, fetch: async (url, options) => { requests.push({ url, options }); return Response.json({ choices: [{ message: { content: 'Test provider fixture reply' }, finish_reason: 'stop' }], usage: { total_tokens: 8 } }); } });
    await service.configure({ enabled: true, baseUrl: 'https://provider.invalid/v1/', apiKey: 'fixture-only-key', model: 'pocket-model', rememberKey: false });
    const result = await service.quiet({ messages: [{ role: 'user', content: 'Hello' }], parameters: { temperature: 0.4, max_tokens: 64 } });
    const body = JSON.parse(requests[0].options.body);
    assert.equal(requests[0].url, '/api/backends/chat-completions/generate');
    assert.equal(body.custom_url, 'https://provider.invalid/v1');
    assert.equal(body.model, 'pocket-model');
    assert.equal(JSON.parse(body.custom_include_headers).Authorization, 'Bearer fixture-only-key');
    assert.equal(body.chat_completion_source, 'custom');
    assert.equal(result.content, 'Test provider fixture reply');
    assert.deepEqual(hostSettings, { chat_completion_source: 'openai', openai_model: 'host-model' });
    assert.equal(JSON.stringify([...storage.files.values()]).includes('fixture-only-key'), false);
    assert.equal(storage.secrets.size, 0);
    service.destroy();
});

export { memoryStorage };
