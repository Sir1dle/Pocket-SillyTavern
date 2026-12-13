import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { inspectSetup } from './setup-fixture.mjs';
const root = path.resolve(import.meta.dirname, '../..');

test('the setup connection form is usable without leaving the dialog', async () => {
    const result = await inspectSetup(root, { exerciseConnection: true });
    assert.deepEqual(result.apiFields.filter(field => field.type !== 'checkbox').map(field => field.name), ['pocket_api_base_url', 'pocket_api_key', 'pocket_api_model'], 'URL, key and model must be present inside the setup dialog');
    assert.equal(result.automaticProviderRequests, 0);
    assert.equal(result.saveSentNoProviderRequest, true);
    assert.equal(result.savedConfig.enabled, true);
    assert.equal(result.savedConfig.baseUrl, 'https://setup-provider-fixture.invalid/v1');
    assert.equal(result.savedConfig.model, 'setup-fixture-model');
    assert.equal(result.savedConfig.keyPresent, true);
    assert.equal(result.providerRequestCount, 1, 'Only an explicit connection test may generate');
    assert.equal(result.testDestination, 'https://setup-provider-fixture.invalid/v1');
    assert.equal(result.testModel, 'setup-fixture-model');
    assert.equal(result.independentKeyUsed, true);
    assert.equal(result.apiFormStayedAttached, true, 'Connection updates must not detach the form or hide its result');
    assert.equal(result.nativeConnectionUnchanged, true);
    assert.equal(result.draftPreserved, true);
    assert.deepEqual(result.errors, []);
});

test('setup explains the four steps in plain language', async () => {
    const result = await inspectSetup(root, { exercise: true });
    assert.match(result.text, /Follow these four steps/);
    assert.match(result.text, /SillyTavern chat connection/);
    assert.match(result.text, /This step is optional/);
    assert.match(result.text, /does not change your character-chat connection/);
    assert.doesNotMatch(result.text, /Lumiverse|sanitized|situational first-turn hooks/);
    assert.equal(result.dismissed, true);
    assert.equal(result.reopened, true);
    assert.equal(result.draftPreserved, true);
    assert.equal(result.nativeConnectionUnchanged, true);
    assert.deepEqual(result.errors, []);
});

