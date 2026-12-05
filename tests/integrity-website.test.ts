import {it as test} from 'vitest';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {website}=createRequire(import.meta.url)('../scripts/integrity/website.cjs');
const contract={home_title:'Teams',forbidden_home_copy:['Old brand']};
const config={origin:'https://www.teams.example',retired_origin:'https://preview.example',expected_release:'reviewed-release'};
const good=()=>new Response('<title>Teams</title>',{headers:{'content-type':'text/html','x-teams-release':'reviewed-release'}});
const redirect=(location='https://www.teams.example/',status=308)=>new Response(null,{status,headers:{location}});
test('checks canonical HTML and the exact permanent retirement redirect separately',async()=>{
 const urls:string[]=[];const result=await website(config,contract,async(url:string,init:RequestInit)=>{urls.push(url);assert.equal(init.redirect,'manual');return urls.length===1?good():redirect();});
 assert.deepEqual(result.problems,[]);assert.deepEqual(urls,['https://www.teams.example/','https://preview.example/']);
});
for(const status of [308,404,502])test('HTTP '+status+' is not falsely classified as metadata/release change',async()=>{
 const result=await website({...config,retired_origin:undefined},contract,async()=>new Response(null,{status}));
 assert(result.problems.includes('Homepage HTTP '+status));assert(!result.problems.includes('Sharing metadata regression'));assert(!result.problems.includes('Website release fingerprint changed'));
});
for(const location of ['https://evil.example/','http://www.teams.example/','https://www.teams.example/login'])test('rejects retired destination '+location+' without following it',async()=>{
 let calls=0;const r=await website(config,contract,async()=>++calls===1?good():redirect(location));assert.equal(calls,2);assert.deepEqual(r.problems,['Retired preview redirect regression']);
});
test('wrong redirect status is still a regression',async()=>{let calls=0;const r=await website(config,contract,async()=>++calls===1?good():redirect(undefined,302));assert.deepEqual(r.problems,['Retired preview redirect regression']);});
test('genuine release and metadata regressions remain visible',async()=>{const r=await website({...config,retired_origin:undefined},contract,async()=>new Response('<title>Wrong</title>',{headers:{'content-type':'text/html','x-teams-release':'unexpected'}}));assert.deepEqual(r.problems,['Website release fingerprint changed','Sharing metadata regression']);});
test('non-HTML 200 is rejected',async()=>{const r=await website({...config,retired_origin:undefined},contract,async()=>Response.json({}));assert.deepEqual(r.problems,['Homepage content type regression']);});
test('network failure remains unavailable, not healthy',async()=>{await assert.rejects(website(config,contract,async()=>{throw Error('network');}));});
for(const origin of ['http://www.teams.example','https://user:pass@www.teams.example'])test('rejects unsafe configured origin',async()=>{await assert.rejects(website({...config,origin},contract,async()=>{assert.fail('must not fetch');}));});
