const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync('web/overview.js','utf8');
const inventory = src.slice(src.indexOf(' async function portNames'),src.indexOf(' function renderPorts'));
const device=(name,type='switch')=>({getName:()=>name,getType:()=>type});
const lan=['lan1','lan2','lan3','lan4'];
const all=[...lan,'wan'];
const ds=[device('eth0','ethernet'),device('br-lan','bridge'),device('wan'),device('lan3'),device('lan1')];
async function test(ports,board,want){
 const Lc={require:()=>({read:()=>JSON.stringify(board)})};
 const {portNames,physicalPorts}=new Function('Lc',inventory+';return {portNames,physicalPorts}')(Lc);
 const names=await portNames({declare:()=>()=>ports});
 const list=physicalPorts(ds,names,{instantiateDevice:device});
 assert.deepEqual(list.map(d=>d.getName()),want);
}
(async()=>{
 await test([...all,'wan'].map(device=>({device})),{},all);
 await test([],{network:{lan:{ports:lan},wan:{device:'wan'}}},all);
 await test([{device:'wan'}],{network:{lan:{ports:lan},wan:{device:'wan'}}},all);
 await test([{device:'lan1'}],{network:{lan:{ports:lan},wan:{device:'wan'}}},all);
 await test([{device:'eth0'}],{network:{lan:{device:'eth0.1'},wan:{device:'eth0.2'}}},['eth0']);
 await test([{device:'wan'}],{network:{lan:{ports:['lan1','lan1','lan2']},wan:{device:'wan'}}},['lan1','lan2','wan']);
 await test(null,{},['eth0','lan1','lan3','wan']);
 console.log('Port inventory PASS');
})().catch(err=>{console.error(err);process.exitCode=1;});
