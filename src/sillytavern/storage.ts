/** Account-scoped Pocket files. Secrets deliberately use a separate object store. */
export function createPocketStorage(options: { indexedDB?: IDBFactory; databaseName?: string } = {}) {
    const factory = options.indexedDB || globalThis.indexedDB;
    if (!factory) throw new Error('Pocket requires IndexedDB. Enable browser storage for SillyTavern.');
    const databaseName = options.databaseName || 'pocket-sillytavern';
    let closed = false;
    const database = new Promise<IDBDatabase>((resolve, reject) => {
        const request = factory.open(databaseName, 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains('files')) request.result.createObjectStore('files');
            if (!request.result.objectStoreNames.contains('secrets')) request.result.createObjectStore('secrets');
        };
        request.onsuccess = () => {
            request.result.onversionchange = () => request.result.close();
            resolve(request.result);
        };
        request.onerror = () => reject(request.error || new Error('Could not open Pocket storage.'));
        request.onblocked = () => reject(new Error('Pocket storage is blocked by another tab. Close older Pocket tabs and reload.'));
    });

    function key(value: string): string {
        if (typeof value !== 'string' || !value || value.length > 2048 || value.includes('\u0000')) throw new Error('Invalid Pocket storage path.');
        return value;
    }
    async function transact<T>(storeName: string, mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
        if (closed) throw new Error('Pocket storage is closed.');
        const db = await database;
        return new Promise<T>((resolve, reject) => {
            const transaction = db.transaction(storeName, mode);
            const request = operation(transaction.objectStore(storeName));
            let result: T;
            request.onsuccess = () => { result = request.result; };
            request.onerror = () => reject(request.error || new Error('Pocket storage request failed.'));
            transaction.oncomplete = () => resolve(result);
            transaction.onerror = () => reject(transaction.error || new Error('Pocket storage transaction failed.'));
            transaction.onabort = () => reject(transaction.error || new Error('Pocket storage transaction aborted.'));
        });
    }
    const store = {
        async getJson<T = unknown>(path: string, settings: { fallback?: T; userId?: string } = {}): Promise<T> {
            const value = await transact<unknown>('files', 'readonly', files => files.get(key(path)));
            return structuredClone((value === undefined ? settings.fallback : value) as T);
        },
        async setJson(path: string, value: unknown, _settings: { indent?: number; userId?: string } = {}): Promise<void> {
            // Match Spindle's JSON storage contract rather than persisting live objects/functions.
            const json = JSON.stringify(value);
            if (json === undefined) throw new Error('Pocket storage accepts JSON values only.');
            const data = JSON.parse(json);
            await transact('files', 'readwrite', files => files.put(data, key(path)));
        },
        async delete(path: string, _userId?: string): Promise<void> {
            await transact('files', 'readwrite', files => files.delete(key(path)));
        },
        async list(prefix = '', _userId?: string): Promise<string[]> {
            const keys = await transact<IDBValidKey[]>('files', 'readonly', files => files.getAllKeys());
            return keys.filter((entry): entry is string => typeof entry === 'string' && entry.startsWith(prefix)).sort();
        },
        async getSecret(name: string): Promise<string> {
            const value = await transact<unknown>('secrets', 'readonly', secrets => secrets.get(key(name)));
            return typeof value === 'string' ? value : '';
        },
        async setSecret(name: string, value: string): Promise<void> {
            if (typeof value !== 'string') throw new Error('Pocket secret must be text.');
            if (value) await transact('secrets', 'readwrite', secrets => secrets.put(value, key(name)));
            else await transact('secrets', 'readwrite', secrets => secrets.delete(key(name)));
        },
        async close(): Promise<void> { closed = true; (await database).close(); },
    };
    return store;
}

/** The account-storage marker contains no secret or phone data. */
export function pocketDatabaseName(context: any): string {
    const account = context?.accountStorage;
    if (!account?.getItem || !account?.setItem) return 'pocket-sillytavern';
    const marker = 'pocket-sillytavern-storage-id';
    let id = account.getItem(marker);
    if (!id) {
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
        account.setItem(marker, id);
    }
    return `pocket-sillytavern-${String(id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
