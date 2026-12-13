import { setup as setupFrontend } from '../frontend.js';
import { registerPocketBackend } from 'pocket:sillytavern-backend';
import { createPocketStorage, pocketDatabaseName } from './storage.ts';
import { activeScope, createHostData } from './host-data.ts';
import { createFrontendHost } from './frontend-host.ts';
import { createGenerationService } from './generation.ts';
import { renderIndependentApiSettings } from './provider-settings.ts';
import { localUuid } from '../domain/uuid.js';

/** Preserve Pocket's original backend and UI; translate only the host boundary. */
export async function setupSillyTavern(options: any = {}): Promise<any> {
    const native = options.getContext || (() => (globalThis as any).SillyTavern.getContext());
    let personaModule: any, worldModule: any;
    if (!options.getContext) {
        const hostImport = (url: string) => import(url);
        [personaModule, worldModule] = await Promise.all([hostImport('/scripts/personas.js'), hostImport('/scripts/world-info.js')]);
    }
    const getContext = () => ({ ...native(), ...(personaModule ? {userAvatar: personaModule.user_avatar} : {}), ...(worldModule ? {pocketNativeWorldInfo: worldModule.world_info} : {}) });
    const storage = options.storage || createPocketStorage({ indexedDB: options.indexedDB, databaseName: options.databaseName || pocketDatabaseName(getContext()) });
    const cleanups: (() => void)[] = [];
    const listeners = new Map<string, Set<(...args: any[]) => any>>();
    const frontendListeners = new Set<(payload: any) => void>();
    const backendListeners = new Set<(payload: any) => any>();
    const interceptors = new Set<(messages: any[], context: any) => Promise<any>>();
    const macros = new Map<string, any>();
    const macroCache = new Map<string, string>();
    const toolNames = new Set<string>();
    let destroyed = false;
    let generationId = '', generationType = 'normal', generationScope: any;
    function on(name: string, handler: (...args: any[]) => any) {
        let group = listeners.get(name); if (!group) listeners.set(name, group = new Set()); group.add(handler);
        return () => { group!.delete(handler); };
    }
    async function emit(name: string, payload: any) { let result: any; for (const callback of [...(listeners.get(name) || [])]) { const value = await callback(payload); if (value !== undefined) result = value; } return result; }
    function send(payload: any) { if (!destroyed) for (const callback of [...frontendListeners]) callback(payload); }
    function subscribeNative(name: string, callback: (...args: any[]) => any) {
        const ctx = getContext(), eventName = (ctx.eventTypes || ctx.event_types || {})[name];
        if (!eventName || !ctx.eventSource?.on) return;
        const handler = (...args: any[]) => Promise.resolve(callback(...args)).catch(error => console.error('[Pocket]', name, error));
        ctx.eventSource.on(eventName, handler);
        cleanups.push(() => ctx.eventSource.removeListener(eventName, handler));
    }
    async function continueChat() {
        const scope = activeScope(getContext), ctx = getContext(), textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea');
        if (!scope.chatId || typeof ctx.generate !== 'function') throw new Error('Open a native chat before continuing the story.');
        const original = textarea?.value || ''; if (textarea) { textarea.value = ''; textarea.dispatchEvent(new Event('input', {bubbles:true})); }
        const id = localUuid();
        void Promise.resolve(ctx.generate('normal', {automatic_trigger:true})).catch(error => console.error('[Pocket] Story continuation failed',error)).finally(() => {
            if (textarea && textarea.value === '' && activeScope(getContext).chatId === scope.chatId) { textarea.value = original; textarea.dispatchEvent(new Event('input',{bubbles:true})); }
        });
        return id;
    }
    const data = createHostData({ getContext, storage, fetch: options.fetch, emit, onContinue: continueChat });
    const supported = new Set(['chats','characters','personas','world_books','images','interceptor','generation','chat_mutation','ui_panels']);
    if (getContext().registerFunctionTool) supported.add('tools');
    const permissions = {
        has: (name: string) => supported.has(name),
        getGranted: async () => [...supported],
        request: async (names: string[]) => names.filter(name => supported.has(name)),
        onChanged: (handler: any) => on('PERMISSION_CHANGED',handler),
    };
    const generation = createGenerationService({ getContext, storage, fetch: options.fetch, onChanged: () => { void emit('CONNECTIONS_CHANGED', {}); } });
    const log = Object.fromEntries(['info','warn','error','debug'].map(level => [level,(...values: any[]) => (console as any)[level]('[Pocket]',...values)]));
    const api: any = {
        ...data, permissions, userStorage: storage, uuid: {v4:localUuid}, log,
        generate: {quiet: generation.quiet}, connections: {list: generation.list},
        on, onFrontendMessage(callback: any) { backendListeners.add(callback); return () => backendListeners.delete(callback); }, sendToFrontend: send,
        registerInterceptor(callback: any) { interceptors.add(callback); return () => interceptors.delete(callback); },
        frontendCapabilities: {declare() {}, has: (name: string) => name === 'message_tag_interceptor'},
        registerMacro(definition: any) { macros.set(definition.name, definition); getContext().registerMacro?.(definition.name, () => macroCache.get(definition.name) || '', definition.description); },
        macros: {async resolve(template: string, scope: any = {}) {
            let text = template; for (const [name, definition] of macros) { const value = String(await definition.handler({...activeScope(getContext),...scope}) || ''); macroCache.set(name,value); text = text.split('{{'+name+'}}').join(value); }
            text = text.replace(/\{\{user\}\}/gi, getContext().name1 || 'User').replace(/\{\{char\}\}/gi, getContext().name2 || 'Character');
            return {text,diagnostics:[]};
        }},
        registerTool(definition: any) {
            const ctx = getContext(); if (!ctx.registerFunctionTool) return; toolNames.add(definition.name);
            ctx.registerFunctionTool({ name:definition.name, displayName:definition.display_name || definition.name, description:definition.description, parameters:definition.parameters,
                shouldRegister: () => !destroyed && Boolean(activeScope(getContext).chatId),
                action: async (args: any) => {
                    const scope = activeScope(getContext); if (!scope.chatId) throw new Error('No native chat is open.');
                    const result = await emit('TOOL_INVOCATION',{name:definition.name,toolName:definition.name,tool_name:definition.name,args,arguments:args,...scope,generationId,generationType});
                    return typeof result === 'string' ? result : JSON.stringify(result ?? {error:'Pocket did not return a tool result.'});
                }, formatMessage: () => 'Pocket phone action', stealth:false,
            });
        },
        unregisterTool(name: string) { toolNames.delete(name); getContext().unregisterFunctionTool?.(name); },
        push: {getStatus:async () => ({available:false}), send:async () => false},
        ui: {requestInput:async (config: any) => window.prompt(config?.message || config?.title || 'Pocket',config?.defaultValue || ''), toast:(message: string) => (globalThis as any).toastr?.info(message)},
    };
    const removeBackend = registerPocketBackend(api);
    const flights = new Set<Promise<any>>();
    function dispatch(payload: any) {
        if (destroyed) return Promise.resolve([]);
        const job = Promise.all([...backendListeners].map(callback => callback(payload))); flights.add(job);
        void job.finally(() => flights.delete(job)).catch(() => {}); return job;
    }
    const frontend = createFrontendHost({ getContext:() => ({...getContext(),pocketNativeMessageId:data.messageId}), getActiveChat:() => activeScope(getContext), permissions,
        sendToBackend(payload: any) { void dispatch(payload).catch(error => console.error('[Pocket] Request failed',error)); },
        onBackendMessage(callback: any) { frontendListeners.add(callback); return () => frontendListeners.delete(callback); },
        onHostEvent:on,
        renderIndependentApiSettings: callbacks => renderIndependentApiSettings(generation,callbacks),
    });
    const removeFrontend = setupFrontend(frontend);
    const providerDrawer = document.createElement('details'); providerDrawer.className = 'extension_container pocket-st-provider-settings';
    const providerTitle = document.createElement('summary'); providerTitle.textContent = 'Pocket — Independent API'; providerDrawer.append(providerTitle,renderIndependentApiSettings(generation));
    (document.querySelector('#extensions_settings') || document.querySelector('#extensions_settings2'))?.append(providerDrawer);
    subscribeNative('WORLD_INFO_ACTIVATED',(entries: any[]) => data.setActivated(entries));
    subscribeNative('CHAT_CHANGED',async () => { generationScope = null; generationId = ''; await emit('CHAT_SWITCHED',activeScope(getContext)); });
    subscribeNative('PERSONA_CHANGED',async () => { await emit('PERSONA_CHANGED',activeScope(getContext)); });
    subscribeNative('GENERATION_STARTED',async (type: string, settings: any = {}, dryRun = false) => {
        if (type === 'quiet' || dryRun) return; generationType = type || 'normal'; generationId = localUuid(); generationScope = activeScope(getContext);
        const ctx = getContext(), message = ctx.chat?.at(-1), index = (ctx.chat?.length || 0) - 1;
        await emit('GENERATION_STARTED',{...generationScope,generationId,generationType,hostMessageId:message?.is_user ? undefined : message && data.messageId(message,index),swipeId:message?.swipe_id});
    });
    subscribeNative('CHAT_COMPLETION_PROMPT_READY',async (event: any) => {
        if (event?.dryRun || !Array.isArray(event?.chat)) return;
        const scope = activeScope(getContext); if (!scope.chatId) return;
        let messages = event.chat;
        for (const interceptor of interceptors) { const result = await interceptor(messages,{...scope,generationId,generationType,isDryRun:false}); messages = Array.isArray(result) ? result : result?.messages || messages; }
        if (activeScope(getContext).chatId !== scope.chatId) throw new Error('The active chat changed while Pocket prepared its prompt.');
        event.chat.splice(0,event.chat.length,...messages);
        for (const [name,definition] of macros) macroCache.set(name,String(await definition.handler(scope) || ''));
    });
    for (const eventName of ['MESSAGE_SENT','MESSAGE_RECEIVED','MESSAGE_EDITED','MESSAGE_SWIPED']) subscribeNative(eventName,async (index: number) => {
        const scope = activeScope(getContext), ctx = getContext(), message = ctx.chat?.[Number(index)];
        if (!scope.chatId || !message) return;
        await emit(eventName,{...scope,generationId,generationType,message:data.messageDto(message,Number(index)),messageId:data.messageId(message,Number(index)),swipeId:message.swipe_id || 0});
    });
    subscribeNative('MESSAGE_DELETED',async () => { await emit('CHAT_SWITCHED',activeScope(getContext)); });
    subscribeNative('GENERATION_STOPPED',async () => { if (generationScope?.chatId === activeScope(getContext).chatId) await emit('GENERATION_STOPPED',{...generationScope,generationId,generationType}); });
    subscribeNative('GENERATION_ENDED',async () => {
        if (!generationScope?.chatId || generationScope.chatId !== activeScope(getContext).chatId) return;
        const ctx = getContext(), index = (ctx.chat?.length || 0) - 1, message = ctx.chat?.[index];
        await emit('GENERATION_ENDED',{...generationScope,generationId,generationType,messageId:message && data.messageId(message,index),message:message && data.messageDto(message,index),swipeId:message?.swipe_id || 0});
        generationScope = null; generationId = '';
    });
    const runtime = {api,data,frontend,generation,storage,onBackendMessage:(callback: any) => { frontendListeners.add(callback); return () => frontendListeners.delete(callback); },
        async request(payload: any) { const responses: any[] = []; const callback = (value: any) => { if (!payload.requestId || value.requestId === payload.requestId) responses.push(value); }; frontendListeners.add(callback); try { await dispatch(payload); return responses; } finally { frontendListeners.delete(callback); } },
        async destroy() { if (destroyed) return; destroyed = true; for (const cleanup of cleanups.splice(0)) cleanup(); removeFrontend(); frontend.destroy(); providerDrawer.remove(); removeBackend(); generation.destroy(); await Promise.allSettled([...flights]); for (const name of toolNames) getContext().unregisterFunctionTool?.(name); for (const name of macros.keys()) getContext().unregisterMacro?.(name); generation.destroy(); listeners.clear(); frontendListeners.clear(); backendListeners.clear(); await storage.close(); },
    };
    return runtime;
}

if (typeof document !== 'undefined' && (globalThis as any).SillyTavern?.getContext) {
    void setupSillyTavern().then(runtime => { (globalThis as any).PocketSillyTavern = runtime; }).catch(error => {
        console.error('[Pocket] Initialization failed',error);
        const message = document.createElement('div'); message.className = 'extension_container pocket-st-initialization-error'; message.textContent = 'Pocket could not start: ' + (error instanceof Error ? error.message : String(error));
        (document.querySelector('#extensions_settings') || document.body).append(message);
    });
}
