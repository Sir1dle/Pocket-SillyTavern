/** Synchronous, bounded identifiers; identity contains both card/group and chat name. */
export function identityKey(value: string): string {
    let a = 2166136261, b = 2246822519;
    for (let i = 0; i < value.length; i++) { a = Math.imul(a ^ value.charCodeAt(i), 16777619); b = Math.imul(b ^ value.charCodeAt(i), 3266489917); }
    return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
export function characterKey(card: any): string { return 'st-character-' + identityKey(String(card?.avatar || card?.name || '')); }
export function activeScope(getContext: () => any): { chatId: string | null; characterId: string | null } {
    if (typeof getContext !== 'function') throw new Error('The native context getter must be a function.');
    const ctx = getContext();
    const card = ctx.characters?.[ctx.characterId];
    const group = ctx.groupId == null ? null : ctx.groups?.find((entry: any) => String(entry.id) === String(ctx.groupId));
    const filename = ctx.getCurrentChatId?.() || ctx.chatId || group?.chat_id || card?.chat;
    if (!filename || (!card && !group)) return { chatId: null, characterId: null };
    const characterId = group ? '_none' : characterKey(card);
    return { chatId: 'st-chat-' + identityKey(JSON.stringify([group ? 'group:' + group.id : characterId, filename])), characterId };
}
export function createHostData(options: { getContext: () => any; storage: any; fetch?: typeof fetch; emit?: (name: string, payload: any) => Promise<any>; onContinue?: () => string | Promise<string> }) {
    const { getContext } = options;
    function bound(chatId: string) {
        const scope = activeScope(getContext);
        if (!chatId || scope.chatId !== chatId) throw new Error('That native SillyTavern chat is not open. Reopen the original active chat.');
        return { ctx: getContext(), scope };
    }
    function messageId(message: any, index: number): string {
        return message?.extra?.pocketSTId || 'st-message-' + identityKey(JSON.stringify([activeScope(getContext).chatId, message.send_date || index, message.name || '', index]));
    }
    function messageDto(message: any, index: number): any {
        return { id: messageId(message, index), index_in_chat: index, role: message.is_user ? 'user' : message.is_system ? 'system' : 'assistant',
            content: String(message.mes || ''), name: String(message.name || ''), created_at: message.send_date, updated_at: message.send_date,
            swipe_id: message.swipe_id || 0, swipes: message.swipes ? [...message.swipes] : [String(message.mes || '')],
            metadata: structuredClone(message.extra?.pocketSTMetadata || {}), extra: structuredClone(message.extra || {}), is_hidden: Boolean(message.is_system),
        };
    }
    function cardDto(card: any): any {
        const data = card.data || card;
        return { ...structuredClone(data), id: characterKey(card), name: card.name || data.name || '', description: data.description || card.description || '',
            personality: data.personality || '', scenario: data.scenario || '', first_mes: data.first_mes || '', mes_example: data.mes_example || '',
            image_id: 'st-card-image:' + String(card.avatar || ''), world_book_ids: data.extensions?.world ? [data.extensions.world] : [] };
    }
    function page<T>(items: T[], settings: any = {}) { const offset = Math.max(0, Number(settings.offset) || 0), limit = Math.max(1, Math.min(500, Number(settings.limit) || 100)); return { data: items.slice(offset, offset + limit), total: items.length }; }
    const api: any = {
        bound, messageId, messageDto,
        characters: {
            async list(settings: any = {}) { return page((getContext().characters || []).map(cardDto), settings); },
            async get(id: string) { const card = (getContext().characters || []).find((entry: any) => characterKey(entry) === id); return card ? cardDto(card) : null; },
        },
        chats: {
            async getActive() { const scope = activeScope(getContext); return scope.chatId ? api.chats.get(scope.chatId) : null; },
            async get(chatId: string) { const { ctx, scope } = bound(chatId); return { id: chatId, character_id: scope.characterId, name: ctx.getCurrentChatId?.() || ctx.chatId || '', metadata: structuredClone(ctx.chatMetadata || {}) }; },
        },
        chat: {
            async getMessages(chatId: string, settings: any = {}) { const { ctx } = bound(chatId); const rows = (ctx.chat || []).map(messageDto);
                if (Number(settings.tail) > 0) return rows.slice(-Number(settings.tail));
                return settings.limit ? rows.slice(Number(settings.offset) || 0, (Number(settings.offset) || 0) + Number(settings.limit)) : rows;
            },
        },
    };
    function makeUuid(): string { const bytes=new Uint8Array(16); globalThis.crypto.getRandomValues(bytes); bytes[6]=(bytes[6]&15)|64; bytes[8]=(bytes[8]&63)|128; const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join(''); return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`; }
    let activated: any[] = [];
    const requestFetch = options.fetch || globalThis.fetch.bind(globalThis);
    async function persist(ctx: any) { if (typeof ctx.saveChat !== 'function') throw new Error('Native chat saving is unavailable.'); await ctx.saveChat(); }
    function findMessage(ctx: any, id: string) {
        const index = (ctx.chat || []).findIndex((entry: any, at: number) => messageId(entry, at) === id);
        if (index < 0) throw new Error('Pocket source message is no longer in the active chat.');
        return { index, message: ctx.chat[index] };
    }
    function personaDto(id: string): any {
        const ctx = getContext(), info = ctx.powerUserSettings?.persona_descriptions?.[id] || {};
        return { id, name: ctx.powerUserSettings?.personas?.[id] || ctx.name1 || 'User', description: info.description || '',
            image_id: 'st-persona-image:' + id, world_book_ids: info.lorebook ? [info.lorebook] : [], metadata: {} };
    }
    function personaIds(): string[] { const ctx = getContext(); return [...new Set([...Object.keys(ctx.powerUserSettings?.personas || {}), ctx.userAvatar || ctx.chatMetadata?.persona || ctx.powerUserSettings?.default_persona].filter(Boolean))] as string[]; }
    api.personas = {
        async list(settings: any = {}) { return page(personaIds().map(personaDto), settings); },
        async get(id: string) { return personaIds().includes(id) ? personaDto(id) : null; },
        async getActive() { const ctx = getContext(), ids = personaIds(); const id = ctx.userAvatar || ctx.chatMetadata?.persona || ctx.powerUserSettings?.default_persona || ids[0]; return id ? personaDto(id) : { id: 'st-default-persona', name: ctx.name1 || 'User', description: ctx.powerUserSettings?.persona_description || '', image_id: '', metadata: {} }; },
    };
    api.council = { async getActive(chatId: string) { const {ctx} = bound(chatId); const group = ctx.groups?.find((entry: any) => String(entry.id) === String(ctx.groupId)); const avatars = new Set(group?.members || []); return { members: (ctx.characters || []).filter((entry: any) => avatars.has(entry.avatar)).map((entry: any) => ({ character_id: characterKey(entry), name: entry.name })) }; } };
    Object.assign(api.chat, {
        async appendMessage(chatId: string, value: any) {
            const {ctx} = bound(chatId), id = makeUuid();
            const message = { name: value.name || (value.role === 'user' ? ctx.name1 : ctx.name2) || 'Pocket', is_user: value.role === 'user', is_system: value.role === 'system' || value.is_hidden === true,
                mes: String(value.content || ''), send_date: new Date().toISOString(), extra: { pocketSTId: id, pocketSTMetadata: structuredClone(value.metadata || {}) } };
            if (!Array.isArray(ctx.chat)) throw new Error('Native chat is unavailable.');
            ctx.chat.push(message); ctx.addOneMessage?.(message); await persist(ctx);
            return messageDto(message, ctx.chat.length - 1);
        },
        async updateMessage(chatId: string, id: string, value: any) {
            const {ctx} = bound(chatId), {index, message} = findMessage(ctx, id);
            message.extra ||= {}; message.extra.pocketSTId ||= id;
            if (typeof value.content === 'string') { message.mes = value.content; if (Array.isArray(message.swipes)) message.swipes[message.swipe_id || 0] = value.content; }
            if (value.metadata) message.extra.pocketSTMetadata = { ...(message.extra.pocketSTMetadata || {}), ...structuredClone(value.metadata) };
            ctx.updateMessageBlock?.(index, message); await persist(ctx); return messageDto(message, index);
        },
        async setMessageHidden(chatId: string, id: string, hidden: boolean) { const {ctx} = bound(chatId), {index, message} = findMessage(ctx, id); message.is_system = hidden === true; ctx.updateMessageBlock?.(index,message); await persist(ctx); },
        async continue(chatId: string) { bound(chatId); if (!options.onContinue) throw new Error('Native chat continuation is unavailable.'); return options.onContinue(); },
    });
    async function loadBook(name: string): Promise<any[]> {
        const ctx = getContext(); if (typeof ctx.loadWorldInfo !== 'function') throw new Error('Native world-book loading is unavailable.');
        const book = await ctx.loadWorldInfo(name);
        return Object.entries(book?.entries || {}).map(([uid, raw]: [string, any]) => ({ ...structuredClone(raw), id: encodeURIComponent(name) + '::' + String(raw.uid ?? uid), world_book_id: name,
            name: raw.comment || '', content: raw.content || '', keywords: raw.key || [], keys: raw.key || [], secondary_keys: raw.keysecondary || [], enabled: !raw.disable, constant: raw.constant === true }));
    }
    api.setActivated = (entries: any[]) => { activated = Array.isArray(entries) ? structuredClone(entries) : []; };
    api.world_books = {
        async getGlobal() { const ctx = getContext(); return [...(ctx.pocketNativeWorldInfo?.globalSelect || ctx.powerUserSettings?.world_info?.globalSelect || [])]; },
        async getForChat(chatId: string) { const {ctx} = bound(chatId); return ctx.chatMetadata?.world_info ? [ctx.chatMetadata.world_info] : []; },
        async getForCharacter(id: string) { return (await api.characters.get(id))?.world_book_ids || []; },
        async getForPersona(id: string) { return (await api.personas.get(id))?.world_book_ids || []; },
        async getActivated(chatId: string) { bound(chatId); return activated.map(entry => encodeURIComponent(entry.world || entry.world_book_id || '') + '::' + String(entry.uid ?? entry.id)); },
        entries: {
            async list(bookId: string, settings: any = {}) { return page(await loadBook(bookId), settings); },
            async get(id: string) { const split = id.lastIndexOf('::'); if (split < 0) return null; const name = decodeURIComponent(id.slice(0, split)), uid = id.slice(split + 2); return (await loadBook(name)).find(entry => entry.id.endsWith('::' + uid)) || null; },
        },
    };
    const imagePath = (id: string) => 'sillytavern/images/' + encodeURIComponent(id) + '.json';
    const mimeFromName = (name: string) => /\.webp$/i.test(name) ? 'image/webp' : /\.gif$/i.test(name) ? 'image/gif' : /\.jpe?g$/i.test(name) ? 'image/jpeg' : 'image/png';
    function nativeImage(id: string): any {
        const ctx = getContext(); let file = '', type = '';
        if (id.startsWith('st-card-image:')) { file = id.slice(14); type = 'avatar'; if (!(ctx.characters || []).some((entry: any) => entry.avatar === file)) return null; }
        if (id.startsWith('st-persona-image:')) { file = id.slice(17); type = 'persona'; if (!personaIds().includes(file)) return null; }
        if (!file || !type) return null;
        return { id, url: ctx.getThumbnailUrl?.(type, file) || '', mime_type: mimeFromName(file), filename: file, source: type, owned: false };
    }
    async function imageUpload(dataUrl: string, settings: any = {}): Promise<any> {
        const match = /^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(dataUrl);
        if (!match) throw new Error('Pocket accepts PNG, JPEG, WebP and GIF image data only.');
        if (match[2].length > 12 * 1024 * 1024) throw new Error('Pocket image exceeds the upload limit.');
        const id = 'st-owned-image-' + makeUuid(), format = match[1] === 'jpg' ? 'jpeg' : match[1];
        const response = await requestFetch('/api/images/upload', { method: 'POST', headers: getContext().getRequestHeaders(), body: JSON.stringify({ image: match[2], format, ch_name: 'Pocket', filename: id + '.' + (format === 'jpeg' ? 'jpg' : format) }) });
        if (!response.ok) throw new Error('Pocket image upload failed (HTTP ' + response.status + ').');
        const result = await response.json(), path = '/' + String(result.path || '').replace(/^\/+/, '');
        if (!path.startsWith('/user/images/Pocket/')) throw new Error('Native upload did not return a Pocket-owned image path.');
        const image = { id, url: path, mime_type: 'image/' + format, filename: settings.originalFilename || id, owned: true, source: 'pocket', created_at: new Date().toISOString() };
        await options.storage.setJson(imagePath(id), image); return image;
    }
    api.images = {
        async get(id: string, settings: any = {}) { const own = await options.storage.getJson(imagePath(id), { fallback: null }); return own || (settings.onlyOwned ? null : nativeImage(id)); },
        async getUrl(id: string) { return (await api.images.get(id))?.url || ''; },
        async list(settings: any = {}) {
            const keys = await options.storage.list('sillytavern/images/'), own = (await Promise.all(keys.map((key: string) => options.storage.getJson(key, { fallback: null })))).filter(Boolean);
            const native = settings.onlyOwned ? [] : [...(getContext().characters || []).map((card: any) => nativeImage('st-card-image:' + card.avatar)), ...personaIds().map(id => nativeImage('st-persona-image:' + id))].filter(Boolean);
            return page([...own, ...native], settings);
        },
        uploadFromDataUrl: imageUpload,
        async uploadFromUrl(url: string, settings: any = {}) { if (!/^https:\/\//i.test(url)) throw new Error('Remote Pocket uploads require HTTPS.'); const response = await requestFetch(url); if (!response.ok) throw new Error('Remote image could not be fetched; upload it from your device instead.'); const blob = await response.blob(); if (!/^image\/(png|jpeg|webp|gif)$/.test(blob.type)) throw new Error('Remote response is not a supported image.'); const data = new Uint8Array(await blob.arrayBuffer()); let binary = ''; for (const byte of data) binary += String.fromCharCode(byte); return imageUpload('data:' + blob.type + ';base64,' + btoa(binary), settings); },
        async delete(id: string) { const image = await options.storage.getJson(imagePath(id), { fallback: null }); if (!image?.owned || !image.url?.startsWith('/user/images/Pocket/')) return false; const response = await requestFetch('/api/images/delete', { method: 'POST', headers: getContext().getRequestHeaders(), body: JSON.stringify({ path: image.url }) }); if (!response.ok) throw new Error('Native Pocket image deletion failed.'); await options.storage.delete(imagePath(id)); return true; },
    };
    return api;
}
