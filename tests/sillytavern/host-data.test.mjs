import test from 'node:test';
import assert from 'node:assert/strict';
let activeScope, createHostData;
try { ({ activeScope, createHostData } = await import('../../src/sillytavern/host-data.ts')); }
catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }

test('native Pocket chat identity stays tied to character avatar plus chat filename', async () => {
    assert.equal(typeof activeScope, 'function', 'SillyTavern data adapter is missing');
    const ctx = { characterId: 0, characters: [{ avatar: 'Alice.png', name: 'Alice', chat: 'shared-name' }, { avatar: 'Bob.png', name: 'Bob', chat: 'shared-name' }], getCurrentChatId: () => 'shared-name', chat: [{ name: 'Alice', mes: 'Original scene', is_user: false, send_date: '2026-12-13 12:00' }], chatMetadata: {}, getThumbnailUrl: (_type, file) => '/thumbnail?file=' + encodeURIComponent(file) };
    const getContext = () => ctx;
    const alice = activeScope(getContext);
    ctx.characterId = 1;
    const bob = activeScope(getContext);
    assert.notEqual(alice.chatId, bob.chatId);
    ctx.characters.reverse(); ctx.characterId = 0;
    assert.deepEqual(activeScope(getContext), bob);
    const files = new Map();
    const data = createHostData({ getContext, storage: { getJson: async (k, o = {}) => files.get(k) ?? o.fallback, setJson: async (k,v) => files.set(k,v), delete: async k => files.delete(k), list: async p => [...files.keys()].filter(k=>k.startsWith(p)) } });
    assert.equal((await data.chats.getActive()).id, bob.chatId, 'Native active-chat lookup must retain its getter');
    const before = JSON.stringify(ctx.chat);
    const messages = await data.chat.getMessages(bob.chatId, { tail: 1, light: true });
    assert.equal(messages[0].content, 'Original scene');
    assert.equal(messages[0].role, 'assistant');
    assert.equal(JSON.stringify(ctx.chat), before, 'Reading native chat must not mutate it');
    await assert.rejects(data.chat.getMessages(alice.chatId, {}), /active chat|not open/i);
});

test('native host adapters persist Pocket messages, resolve personas and lore, and own only their uploads', async () => {
    const files = new Map(), requests = [];
    const storage = { getJson: async (k, o = {}) => structuredClone(files.get(k) ?? o.fallback), setJson: async (k,v) => files.set(k,structuredClone(v)), delete: async k => files.delete(k), list: async p => [...files.keys()].filter(k=>k.startsWith(p)) };
    const ctx = { characterId: 0, characters: [{ avatar: 'Alice.png', name: 'Alice', chat: 'scene', data: { description: 'A pilot', extensions: { world: 'Town' } } }], getCurrentChatId: () => 'scene', chat: [], chatMetadata: {}, userAvatar: 'me.png', name1: 'Reader', powerUserSettings: { personas: { 'me.png': 'Reader' }, persona_descriptions: { 'me.png': { description: 'A traveler' } } }, pocketNativeWorldInfo: { globalSelect: ['Town'] }, getThumbnailUrl: (_type, file) => '/thumbnail?file='+encodeURIComponent(file), getRequestHeaders: () => ({'Content-Type':'application/json'}), addOneMessage() {}, saveChat: async () => {}, updateMessageBlock() {}, loadWorldInfo: async name => ({ entries: { 0: { uid: 0, comment: 'Location', content: 'Town by the sea', key: ['Town'], constant: true } } }) };
    const data = createHostData({ getContext: () => ctx, storage, fetch: async (url, init) => { requests.push({url,init}); if (url === '/api/images/upload') return Response.json({ path: 'user/images/Pocket/fixture.png' }); return Response.json({}); } });
    assert.equal(typeof data.personas?.getActive, 'function', 'Persona/lore/upload host seam is missing');
    const scope = activeScope(() => ctx);
    assert.equal((await data.personas.getActive()).name, 'Reader');
    assert.equal((await data.characters.get(scope.characterId)).description, 'A pilot');
    const appended = await data.chat.appendMessage(scope.chatId, { role: 'user', content: 'Hello', metadata: { source: 'pocket' } });
    assert.equal(ctx.chat[0].mes, 'Hello');
    assert.equal(appended.id, ctx.chat[0].extra.pocketSTId);
    ctx.chat[0].swipes = ['Hello', 'Other']; ctx.chat[0].swipe_id = 0;
    await data.chat.updateMessage(scope.chatId, appended.id, { content: 'Updated' });
    assert.equal(ctx.chat[0].swipes[0], 'Updated');
    assert.equal(ctx.chat[0].swipes[1], 'Other');
    await data.chat.setMessageHidden(scope.chatId, appended.id, true);
    assert.equal((await data.chat.getMessages(scope.chatId))[0].is_hidden, true);
    assert.deepEqual(await data.world_books.getGlobal(), ['Town']);
    const lore = await data.world_books.entries.list('Town', { limit: 1 });
    assert.equal(lore.data[0].content, 'Town by the sea');
    assert.equal((await data.world_books.entries.get(lore.data[0].id)).world_book_id, 'Town');
    const photo = await data.images.uploadFromDataUrl('data:image/png;base64,iVBORw0KGgo=', { originalFilename: 'fixture' });
    assert.equal(photo.url, '/user/images/Pocket/fixture.png');
    assert.equal((await data.images.list({ onlyOwned: true })).total, 1);
    assert.equal(await data.images.delete('st-card-image:Alice.png'), false);
    assert.equal(requests.length, 1, 'Card image deletion must not reach the server');
    assert.equal(await data.images.delete(photo.id), true);
    assert.equal((await data.images.list({ onlyOwned: true })).total, 0);
});
