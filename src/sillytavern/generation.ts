export interface IndependentApiConfig {
    enabled: boolean;
    baseUrl: string;
    model: string;
    rememberKey: boolean;
}
const CONFIG_PATH = 'sillytavern/independent-api.json';
const SECRET_NAME = 'independent-api-key';
export const INDEPENDENT_CONNECTION_ID = 'pocket-independent-api';
export const NATIVE_CONNECTION_ID = 'sillytavern-current';

export function normalizeApiBaseUrl(value: string): string {
    if (!value) return '';
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
        throw new Error('Use an HTTP(S) API base URL without credentials, query parameters or a fragment.');
    }
    return url.toString().replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
}
function resultFromResponse(value: any) {
    if (value?.error) throw new Error(typeof value.error === 'string' ? value.error : value.error.message || 'Provider rejected the request.');
    if (typeof value === 'string') return { content: value, finish_reason: 'stop' };
    if (typeof value?.content === 'string') return value;
    const choice = value?.choices?.[0];
    const content = choice?.message?.content ?? choice?.text ?? value?.results?.[0]?.text ?? value?.response;
    if (typeof content !== 'string') throw new Error('The provider did not return answer text.');
    return { content, finish_reason: choice?.finish_reason || value?.finish_reason || 'stop', usage: value?.usage };
}

export function createGenerationService(options: { getContext: () => any; storage: any; fetch?: typeof fetch; onChanged?: () => void }) {
    const requestFetch = options.fetch || globalThis.fetch.bind(globalThis);
    let config: IndependentApiConfig = { enabled: false, baseUrl: '', model: '', rememberKey: false };
    let apiKey = '';
    let loaded: Promise<void> | undefined;
    let destroyed = false;
    const flights = new Set<AbortController>();
    const publicConfig = () => ({ ...config, keyPresent: Boolean(apiKey) });
    const load = () => loaded ||= (async () => {
        const saved = await options.storage.getJson(CONFIG_PATH, { fallback: null });
        if (saved && typeof saved === 'object') config = {
            enabled: saved.enabled === true, baseUrl: typeof saved.baseUrl === 'string' ? saved.baseUrl : '',
            model: typeof saved.model === 'string' ? saved.model : '', rememberKey: saved.rememberKey === true,
        };
        if (config.rememberKey) apiKey = await options.storage.getSecret(SECRET_NAME);
    })();
    function safeError(error: unknown): Error {
        let message = error instanceof Error ? error.message : String(error);
        if (apiKey) message = message.split(apiKey).join('[redacted]');
        return new Error(message.replace(/\bBearer\s+[^\s"'<>]+/gi, 'Bearer [redacted]').slice(0, 500));
    }
    async function quiet(input: any = {}): Promise<any> {
        await load();
        if (destroyed) throw new Error('Pocket generation service is closed.');
        const controller = new AbortController();
        const signal: AbortSignal | undefined = input.signal;
        if (signal?.aborted) throw signal.reason || new DOMException('Aborted', 'AbortError');
        const cancel = () => controller.abort(signal?.reason);
        signal?.addEventListener('abort', cancel, { once: true });
        flights.add(controller);
        try {
            const ctx = options.getContext();
            const useIndependent = input.connection_id === INDEPENDENT_CONNECTION_ID || (!input.connection_id && config.enabled);
            const parameters = input.parameters && typeof input.parameters === 'object' ? input.parameters : {};
            const messages = Array.isArray(input.messages) ? input.messages.map((message: any) => ({ role: message.role, content: message.content, ...(message.name ? { name: message.name } : {}) })) : [{ role: 'user', content: String(input.prompt || '') }];
            let response: any;
            if (useIndependent) {
                if (!config.baseUrl || !config.model) throw new Error('Set the independent API base URL and model in Pocket settings. No fallback request was sent.');
                const body = {
                    ...parameters, model: parameters.model || config.model, messages, stream: false,
                    max_tokens: Number(parameters.max_tokens) || 1024,
                    chat_completion_source: 'custom', custom_url: normalizeApiBaseUrl(config.baseUrl),
                    // Explicitly override even an empty key: ST must never substitute its saved CUSTOM key.
                    custom_include_headers: JSON.stringify({ Authorization: apiKey ? `Bearer ${apiKey}` : '' }),
                    custom_include_body: '', custom_exclude_body: '',
                };
                const http = await requestFetch('/api/backends/chat-completions/generate', {
                    method: 'POST', headers: ctx.getRequestHeaders(), body: JSON.stringify(body), signal: controller.signal,
                });
                if (!http.ok) throw new Error(`Independent API request failed (HTTP ${http.status}).`);
                response = await http.json();
            } else {
                if (input.connection_id && input.connection_id !== NATIVE_CONNECTION_ID) throw new Error('That Pocket connection is not available in SillyTavern.');
                if (ctx.mainApi === 'openai' && typeof ctx.ChatCompletionService?.presetToGeneratePayload === 'function') {
                    const model = ctx.getChatCompletionModel?.();
                    const payload = await ctx.ChatCompletionService.presetToGeneratePayload({}, {}, { ...parameters, messages, stream:false, max_tokens:Number(parameters.max_tokens)||1024, ...(model ? {model} : {}) });
                    controller.signal.throwIfAborted();
                    const http = await requestFetch('/api/backends/chat-completions/generate',{method:'POST',headers:ctx.getRequestHeaders(),body:JSON.stringify(payload),signal:controller.signal});
                    if (!http.ok) throw new Error(`Native API request failed (HTTP ${http.status}).`);
                    response = await http.json();
                } else {
                    if (typeof ctx.generateRawData !== 'function') throw new Error('SillyTavern raw generation is unavailable. Configure the independent API instead.');
                    response = await ctx.generateRawData({ prompt: messages, responseLength: Number(parameters.max_tokens) || 1024 });
                    controller.signal.throwIfAborted();
                }
            }
            return resultFromResponse(response);
        } catch (error) {
            if (controller.signal.aborted) throw controller.signal.reason || new DOMException('Aborted', 'AbortError');
            throw safeError(error);
        } finally {
            flights.delete(controller);
            signal?.removeEventListener('abort', cancel);
        }
    }
    return {
        quiet,
        async getConfig() { await load(); return publicConfig(); },
        async configure(settings: Partial<IndependentApiConfig> & { apiKey?: string }) {
            await load();
            const next = { ...config, ...Object.fromEntries(Object.entries(settings).filter(([name]) => name !== 'apiKey')) } as IndependentApiConfig;
            next.baseUrl = normalizeApiBaseUrl(next.baseUrl);
            if (typeof next.model !== 'string' || /[\r\n\u0000]/.test(next.model)) throw new Error('Enter a valid model name.');
            if (next.enabled && (!next.baseUrl || !next.model)) throw new Error('An API base URL and model are required before enabling the independent provider.');
            const nextKey = settings.apiKey === undefined ? apiKey : settings.apiKey;
            if (typeof nextKey !== 'string' || /[\r\n\u0000]/.test(nextKey) || nextKey.length > 4096) throw new Error('Enter a valid API key without line breaks.');
            await options.storage.setJson(CONFIG_PATH, { enabled: next.enabled === true, baseUrl: next.baseUrl, model: next.model, rememberKey: next.rememberKey === true });
            await options.storage.setSecret(SECRET_NAME, next.rememberKey ? nextKey : '');
            config = { enabled: next.enabled === true, baseUrl: next.baseUrl, model: next.model, rememberKey: next.rememberKey === true };
            apiKey = nextKey;
            options.onChanged?.();
            return publicConfig();
        },
        async list() {
            await load(); const ctx = options.getContext();
            const native = { id: NATIVE_CONNECTION_ID, name: 'SillyTavern chat connection', provider: ctx.chatCompletionSettings?.chat_completion_source || ctx.mainApi || 'SillyTavern', model: ctx.getChatCompletionModel?.() || '', is_default: !config.enabled, has_api_key: ctx.onlineStatus !== 'no_connection' };
            const independent = { id: INDEPENDENT_CONNECTION_ID, name: 'Pocket independent API', provider: 'OpenAI-compatible', model: config.model, is_default: config.enabled, has_api_key: Boolean(apiKey) };
            return config.baseUrl && config.model ? [native, independent] : config.enabled ? [independent] : [native];
        },
        destroy() { destroyed = true; for (const controller of flights) controller.abort(); flights.clear(); apiKey = ''; },
    };
}
