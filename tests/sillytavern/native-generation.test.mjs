import test from 'node:test';
import assert from 'node:assert/strict';
import {createGenerationService,NATIVE_CONNECTION_ID} from '../../src/sillytavern/generation.ts';
test('native chat-completion generation preserves host settings and supports cancellable direct requests',async()=>{
 const files=new Map(),requests=[];
 const storage={getJson:async(k,o={})=>files.get(k)??o.fallback,setJson:async(k,v)=>files.set(k,v),getSecret:async()=>'',setSecret:async()=>{}};
 const ctx={mainApi:'openai',chatCompletionSettings:{chat_completion_source:'custom',custom_url:'http://native-fixture.invalid/v1',custom_model:'native-fixture',temperature:0.6},getChatCompletionModel:()=> 'native-fixture',getRequestHeaders:()=>({'Content-Type':'application/json','X-CSRF-Token':'csrf-fixture'}),generateRawData:async()=>{throw new Error('A direct cancellable request was expected')},ChatCompletionService:{presetToGeneratePayload:async(_preset,_overrides,payload)=>({chat_completion_source:'custom',custom_url:'http://native-fixture.invalid/v1',...payload})}};
 const before=structuredClone(ctx.chatCompletionSettings);
 const service=createGenerationService({getContext:()=>ctx,storage,fetch:async(url,init)=>{requests.push({url,init,body:JSON.parse(init.body)});return Response.json({choices:[{message:{content:'Native completion fixture'},finish_reason:'stop'}]})}});
 await service.configure({enabled:true,baseUrl:'http://independent-fixture.invalid/v1',model:'independent-fixture',apiKey:'fixture-independent-token'});
 assert.equal((await service.quiet({connection_id:NATIVE_CONNECTION_ID,prompt:'Fixture input',parameters:{temperature:0.2}})).content,'Native completion fixture');
 assert.equal(requests[0].body.custom_url,'http://native-fixture.invalid/v1');
 assert.equal(requests[0].body.temperature,0.2);assert.ok(requests[0].init.signal instanceof AbortSignal);assert.deepEqual(ctx.chatCompletionSettings,before);service.destroy();
});
