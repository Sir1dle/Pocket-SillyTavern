import test from 'node:test';
import assert from 'node:assert/strict';
import { indexedDB } from 'fake-indexeddb';
let createPocketStorage;
try { ({ createPocketStorage } = await import('../../src/sillytavern/storage.ts')); }
catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }

test('Pocket storage persists JSON and keeps secrets out of file listings', async () => {
    assert.equal(typeof createPocketStorage, 'function', 'Pocket IndexedDB storage is not implemented');
    const store = createPocketStorage({ indexedDB, databaseName: 'pocket-test-' + crypto.randomUUID() });
    await store.setJson('phones/fixture.json', { messages: [{ text: 'Hello' }] });
    await store.setSecret('independent-api-key', 'fixture-private-value');
    assert.deepEqual(await store.getJson('phones/fixture.json'), { messages: [{ text: 'Hello' }] });
    assert.deepEqual(await store.list(''), ['phones/fixture.json']);
    assert.equal(await store.getSecret('independent-api-key'), 'fixture-private-value');
    assert.equal(await store.getJson('missing', { fallback: null }), null);
    await store.delete('phones/fixture.json');
    assert.deepEqual(await store.list('phones/'), []);
    await store.close();
});
