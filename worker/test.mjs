import w from './agent.mjs';
import assert from 'node:assert/strict';
const origin='https://eddyflores100-lang.github.io';
const post=(p,o=origin)=>new Request('https://test.example/review',{method:'POST',headers:{Origin:o,'Content-Type':'application/json'},body:JSON.stringify(p)});
const valid={channel:'Instagram',goal:'guardados',title:'Receta de la semana',text:'Quince gramos y una molienda media. Ajusta una variable cada vez.'};
for(const [channel,goal] of [['Instagram','guardados'],['TikTok','conversacion'],['LinkedIn','consultas']]){
 const r=await w.fetch(post({...valid,channel,goal}));assert.equal(r.status,200);assert.equal(r.headers.get('access-control-allow-origin'),origin);const j=await r.json();assert.equal(j.findings.length,3);assert.equal(typeof j.next,'string');assert(j.draft.includes(valid.title));
}
assert.equal((await w.fetch(post(valid,'https://other.example'))).status,403);
assert.equal((await w.fetch(post({...valid,channel:'__proto__'}))).status,400);
assert.equal((await w.fetch(post({...valid,text:'x'.repeat(5000)}))).status,413);
assert.equal((await w.fetch(new Request('https://test.example/review',{method:'OPTIONS',headers:{Origin:origin}}))).status,204);
assert.equal((await w.fetch(new Request('https://test.example/health'))).status,200);
console.log('8 verificaciones Worker OK');
