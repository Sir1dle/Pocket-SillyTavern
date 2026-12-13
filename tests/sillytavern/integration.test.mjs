import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

test('native SillyTavern manifest loads a self-contained Pocket ESM bootstrap', async () => {
    const root = path.resolve(import.meta.dirname, '../..');
    let manifest;
    try { manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    assert.ok(manifest?.display_name && manifest?.js, 'Native SillyTavern manifest/build is missing');
    const entry = path.resolve(root, manifest.js);
    assert.ok(entry.startsWith(root + path.sep));
    await access(entry);
    const extension = await import(pathToFileURL(entry).href);
    assert.equal(typeof extension.setupSillyTavern, 'function');
});


test('original Pocket UI saves native-chat phone state and routes a labelled independent-provider fixture', async t => {
    const { JSDOM } = await import('jsdom');
    const { indexedDB } = await import('fake-indexeddb');
    const dom = new JSDOM('<!doctype html><html><head></head><body><div id="extensions_settings"></div><form id="send_form"><textarea id="send_textarea">Keep this draft</textarea><button id="send_but" type="button">Send</button></form><div id="chat"><div class="mes" mesid="0"><div class="mes_text">Fixture scene</div></div></div></body></html>',{url:'http://localhost:8093',pretendToBeVisual:true});
    const saved=new Map();
    for (const key of ['window','document','Element','HTMLElement','HTMLInputElement','HTMLTextAreaElement','HTMLSelectElement','HTMLImageElement','HTMLDialogElement','HTMLButtonElement','HTMLCanvasElement','Node','MutationObserver','DOMParser','DOMException','Event','MouseEvent','Image','Option','FileReader','getComputedStyle','requestAnimationFrame','cancelAnimationFrame']) {
        saved.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
        const value=dom.window[key]; Object.defineProperty(globalThis,key,{configurable:true,writable:true,value:typeof value==='function' && ['getComputedStyle','requestAnimationFrame','cancelAnimationFrame'].includes(key) ? value.bind(dom.window) : value});
    }
    dom.window.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
    const bus=new Map(), requests=[], events={CHAT_CHANGED:'chat_changed',PERSONA_CHANGED:'persona_changed',WORLD_INFO_ACTIVATED:'world_info',GENERATION_STARTED:'generation_started',GENERATION_ENDED:'generation_ended',MESSAGE_SENT:'message_sent',MESSAGE_RECEIVED:'message_received',MESSAGE_EDITED:'message_edited',MESSAGE_SWIPED:'message_swiped'};
    const ctx={characterId:0,characters:[{avatar:'Alice.png',name:'Alice',chat:'fixture',data:{description:'Fixture pilot',first_mes:'Fixture scene',extensions:{}}}],chat:[{name:'Alice',mes:'Fixture scene',is_user:false,is_system:false,send_date:'2026-12-13 12:00'}],chatMetadata:{},name1:'Reader',name2:'Alice',userAvatar:'reader.png',getCurrentChatId:()=> 'fixture',getThumbnailUrl:(_type,file)=>'/thumbnail?file='+encodeURIComponent(file),getRequestHeaders:()=>({'Content-Type':'application/json'}),powerUserSettings:{personas:{'reader.png':'Reader'},persona_descriptions:{'reader.png':{description:'Fixture traveler'}}},mainApi:'openai',onlineStatus:'no_connection',chatCompletionSettings:{chat_completion_source:'custom',custom_url:'https://host-fixture.invalid/v1',custom_model:'host-fixture'},getChatCompletionModel:()=> 'host-fixture',generateRawData:async()=> 'Native provider fixture',saveChat:async()=>{},addOneMessage(){},updateMessageBlock(){},registerMacro(){},unregisterMacro(){},registerFunctionTool(){},unregisterFunctionTool(){},eventTypes:events,eventSource:{on(name,fn){if(!bus.has(name))bus.set(name,new Set());bus.get(name).add(fn)},removeListener(name,fn){bus.get(name)?.delete(fn)}}};
    const before=JSON.stringify(ctx.chatCompletionSettings);
    const module=await import(pathToFileURL(path.resolve(import.meta.dirname,'../../dist/sillytavern.js')).href);
    let runtime;
    t.after(async()=>{await runtime?.destroy();dom.window.close();for(const [key,descriptor] of saved){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]}});
    runtime=await module.setupSillyTavern({getContext:()=>ctx,indexedDB,databaseName:'pocket-native-integration',fetch:async(url,init)=>{requests.push({url,body:JSON.parse(init.body)});return Response.json({choices:[{message:{content:'Independent provider fixture'},finish_reason:'stop'}]})}});
    assert.equal(runtime.api.permissions.has('generation'),true,'Native text generation must be enabled');
    assert.ok(document.querySelector('.pocket-st-drawer'),'Original Pocket drawer was not mounted');
    assert.ok(document.querySelector('[data-pocket-independent-api]'),'Independent provider section was not mounted');
    await runtime.request({type:'lumiphone:set_enabled',enabled:true,requestId:'fixture-enable'});
    const scope=runtime.frontend.getActiveChat();
    await runtime.request({type:'lumiphone:save_context_scenario',...scope,scenario:'Persistent native fixture scenario',requestId:'fixture-scenario'});
    const phoneFiles=await runtime.storage.list('phones/');
    assert.ok(phoneFiles.length,'Original Pocket backend did not persist a phone');
    const phone=await runtime.storage.getJson(phoneFiles[0]);
    assert.equal(phone.contextScenario,'Persistent native fixture scenario');
    await runtime.generation.configure({enabled:true,baseUrl:'https://pocket-fixture.invalid/v1',model:'pocket-fixture',apiKey:'fixture-independent-token',rememberKey:false});
    assert.equal((await runtime.api.generate.quiet({prompt:'Labelled fixture input'})).content,'Independent provider fixture');
    assert.equal(requests.length,1);
    assert.equal(requests[0].body.custom_url,'https://pocket-fixture.invalid/v1');
    assert.equal(requests[0].body.model,'pocket-fixture');
    assert.equal(JSON.stringify(ctx.chatCompletionSettings),before,'Independent generation modified native chat settings');
    assert.equal(document.querySelector('#send_textarea').value,'Keep this draft');
    assert.equal(JSON.stringify(phone).includes('fixture-independent-token'),false);
    await runtime.destroy();runtime=undefined;
    runtime=await module.setupSillyTavern({getContext:()=>ctx,indexedDB,databaseName:'pocket-native-integration',fetch:async()=>{throw new Error('No request should be sent on reload')}});
    assert.equal((await runtime.storage.getJson(phoneFiles[0])).contextScenario,'Persistent native fixture scenario');
});
