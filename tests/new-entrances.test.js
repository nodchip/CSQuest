import test from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,newEntranceIds,checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {getWorkshopExperiment} from '../src/workshop-experiments.js';
import {vectorNext} from '../src/distance-vector.js';
import {linkSnapshot} from '../src/link-state.js';
import {decodeEscapedFrame,framePayload} from '../src/frame-escaping.js';
import {modulationModes} from '../src/signal-modulation.js';
import {campusResult} from '../src/campus-topology.js';
import {spanningCases,spanningExpected} from '../src/spanning-tree-election.js';
import {vlanRun} from '../src/vlan-separation.js';
import {cellularStep,createCellularTrial} from '../src/cellular-registration.js';
import {roamingStep,createRoamingTrial} from '../src/wireless-roaming.js';
import {createDtnTrial,dtnStep} from '../src/delay-tolerant.js';
import {createSdnTrial,sdnSend} from '../src/sdn-routes.js';
import {teleportBranch,teleportCorrect,teleportInputs} from '../src/teleport.js';
import {swapBranch,swapCorrect,swapCorrelations} from '../src/entanglement-swap.js';
import {emergingResult} from '../src/emerging-links.js';

test('the lamp ledger distinguishes expression values, variable updates and operator operands',()=>{
 const id='workshop-expressions',quest=newEntrances[id];
 const answers=[[0,1,2],[0,2,3],[2],[0],[1],[2],[0],[2],[1]];
 const wrong=[[0,1],[0,1,2],[0],[1],[0],[1],[1],[0],[0]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 let oil=5;
 const ready=true;
 assert.match(quest.scenarios[2].choices[2],new RegExp(`式の値が ${oil*2+3}、oil は ${oil}`));
 assert.equal(quest.scenarios[3].choices[0],String((oil+3)*2));
 assert.match(quest.scenarios[4].choices[1],new RegExp(`数値の ${5+3} と、文字列の「${'5'+3}」`));
 assert.match(quest.scenarios[5].choices[2],new RegExp(`^${!ready}。ready`));
 oil=oil+3;
 assert.match(quest.scenarios[8].choices[1],new RegExp(`変数は ${oil}、最後の式の値は ${oil+1}`));
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[0,3]}),true);
 assert.equal(validNewEntranceDrafts({[id]:wrong.slice(0,1)},{}),false);
});

test('new requests offer independent situations and validate saved progress',()=>{
 for(const id of newEntranceIds){
  const q=newEntrances[id];
  assert.ok(q.scenarios.length>=2);
  assert.ok(q.intro&&q.goal&&q.lesson);
  for(const [i,s] of q.scenarios.entries()){
   assert.ok(s.prompt&&s.choices.length>=2);
   assert.ok(s.hint||getWorkshopExperiment(id)?.prompts[i],`${id} 場面${i+1} に手がかりがない`);
   assert.equal(checkNewEntrance(id,i,s.answer),true);
   assert.equal(checkNewEntrance(id,i,[]),false);
   assert.equal(checkNewEntrance(id,i,[...s.answer,...s.answer]),false);
  }
  assert.equal(validNewEntranceDrafts({[id]:[q.scenarios[0].answer]},{[id]:[0]}),true);
  assert.equal(validNewEntranceDrafts({[id]:[[]]},{}),false);
 }
 assert.equal(validNewEntranceDrafts({unknown:[]},{}),false);
 assert.equal(validNewEntranceDrafts({}, {unknown:[]}),false);
});

test('the map follows only the route allowed by the case and peers remain distinct networks',()=>{
 const id='tower-internet-networks';
 const paths=[[2,4,0],[2,1,0],[2,3],[2]];
 assert.equal(newEntrances[id].scenarios.length,paths.length);
 for(const [i,path] of paths.entries()){
  assert.equal(checkNewEntrance(id,i,path),true);
  if(path.length>1)assert.equal(checkNewEntrance(id,i,[...path].reverse()),false);
 }
 assert.equal(checkNewEntrance(id,0,paths[1]),false);
 assert.equal(checkNewEntrance(id,1,paths[0]),false);
 assert.equal(checkNewEntrance(id,2,paths[1]),false);
 assert.equal(checkNewEntrance(id,3,[0]),false);
 assert.equal(checkNewEntrance(id,3,[1]),false);
 assert.equal(validNewEntranceDrafts({[id]:paths.slice(0,2)},{[id]:[2]}),true);
 assert.equal(validNewEntranceDrafts({[id]:paths},{[id]:[]}),true);
});
test('shared cart must be returned before the other worker can use it',()=>{
 const q=newEntrances['harbor-parallel'];
 for(const [i,scene] of q.scenarios.entries()){
  assert.equal(checkNewEntrance('harbor-parallel',i,scene.answer),true);
  assert.equal(checkNewEntrance('harbor-parallel',i,[...scene.answer].reverse()),false);
 }
});

test('weather updates prioritize timely delivery and maps prioritize capacity and completeness',()=>{
 const id='tower-network-needs';
 assert.equal(checkNewEntrance(id,0,[1]),true);
 assert.equal(checkNewEntrance(id,0,[0]),false);
 assert.equal(checkNewEntrance(id,0,[2]),false);
 assert.equal(checkNewEntrance(id,1,[2]),true);
 assert.equal(checkNewEntrance(id,1,[0]),false);
 assert.equal(checkNewEntrance(id,1,[1]),false);
});

test('wireless bridging, Ethernet forwarding and routing require different choices',()=>{
 const id='tower-network-devices';
 const expected=[2,2,0,2,1,0];
 assert.equal(newEntrances[id].scenarios.length,expected.length);
 for(const [index,correct] of expected.entries()){
  for(const choice of [0,1,2]){
   assert.equal(checkNewEntrance(id,index,[choice]),choice===correct);
  }
 }
 assert.match(newEntrances[id].scenarios[5].choices[0],/TTL を 4/);
});

test('the water level network uses distinct roles and places for each requirement',()=>{
 const id='tower-distributed-patterns';
 const decisions=[[0],[1],[2],[0],[2,1,0],[0,2]];
 const wrong=[[1],[2],[0],[1],[2,0,1],[1,2]];
 assert.equal(newEntrances[id].scenarios.length,decisions.length);
 for(const [index,decision] of decisions.entries()){
  assert.equal(checkNewEntrance(id,index,decision),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,5,[2,0]),true);
 assert.equal(checkNewEntrance(id,5,[0]),false);
 assert.equal(validNewEntranceDrafts({[id]:decisions.slice(0,4)},{[id]:[2,1]}),true);
});

test('a socket exchange distinguishes listening, connected TCP and UDP endpoint choices',()=>{
 const id='tower-socket-exchange';
 const plans=[[1,3,0,4],[2,0,3,1],[1],[2],[1,2,3],[3,4,0,2],[0]];
 const wrong=[[1,0,3,4],[2,3,0,1],[2],[1],[0,2,3],[3,4,1,2],[1]];
 assert.equal(newEntrances[id].scenarios.length,plans.length);
 for(const [index,plan] of plans.entries()){
  assert.equal(checkNewEntrance(id,index,plan),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.match(newEntrances[id].scenarios[2].prompt,/0・2・1/);
 assert.match(newEntrances[id].scenarios[3].prompt,/0・4・1・2/);
 assert.equal(validNewEntranceDrafts({[id]:plans.slice(0,5)},{[id]:[3,4]}),true);
});

test('TCP performance compares recovery, delay, curve growth and measured results',()=>{
 const id='tower-tcp-performance',quest=newEntrances[id];
 const answers=[[1],[0],[2],[1],[2],[0,2],[0]];
 const wrong=[[2],[2],[0],[2],[0],[0],[1]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.match(quest.scenarios[1].hint,/9通で高速回復.*6通にします/);
 const queued=(12/0.1-12/0.15)*0.1;
 assert.equal(queued,4);
 assert.match(quest.scenarios[3].prompt,/4通で、枠を減らす基準の3通/);
 const targets=[-2,-1,0,1,2].map(offset=>(12+0.4*offset**3).toFixed(1)).join(' → ');
 assert.ok(quest.scenarios[4].prompt.includes(targets));
 assert.equal(checkNewEntrance(id,5,[2,0]),true);
 assert.equal(checkNewEntrance(id,5,[0,1,2]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,5)},{[id]:[2]}),true);
});

test('datagram observations and stop-and-wait rules distinguish lost data from lost acknowledgements',()=>{
 const id='tower-datagram-rules',quest=newEntrances[id];
 const answers=[[0,1,4],[0,2,3],[2,1,0],[1],[2],[0],[1]];
 const wrong=[[0,1,2],[0,1,3],[2,0,1],[0],[0],[1],[0]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,0,[4,0,1]),true);
 assert.equal(checkNewEntrance(id,0,[0,1]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,2)},{[id]:[2,1]}),true);
});

test('network growth distinguishes address sharing, route aggregation and inter-AS policy',()=>{
 const id='tower-network-scale',quest=newEntrances[id];
 const answers=[[1],[0],[2],[0],[2],[1],[0,1],[0,1,3,4]];
 const wrong=[[2],[1],[0],[2],[1],[0],[0,1,2],[0,1,2,3]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,7,[4,1,3,0]),true);
 assert.equal(checkNewEntrance(id,7,[0,1,3]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,7)},{[id]:[0,3]}),true);
});

test('route-control scenarios agree with the distance-vector and link-state models',()=>{
 const id='tower-routing-choices',quest=newEntrances[id];
 const answers=[[2],[0],[1],[2],[2,0,1],[0],[2],[1],[0,1]];
 const wrong=[[0],[2],[2],[0],[0,2,1],[1],[1],[2],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.deepEqual(vectorNext('initial',0),{a:2,b:1});
 assert.deepEqual(vectorNext('failure',0),{a:2,b:3});
 const settled=linkSnapshot(['Ａ','Ｂ','Ｃ','城']);
 assert.equal(settled.dist['城'],4);
 assert.deepEqual(settled.parent,{'Ａ':null,'Ｂ':'Ａ','Ｃ':'Ｂ','城':'Ｃ'});
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,4)},{[id]:[2,0]}),true);
});

test('one-hop signals and framing agree with the modulation and escape models',()=>{
 const id='tower-direct-link',quest=newEntrances[id];
 const answers=[[2],[0],[1],[2],[1],[1],[0],[0,1]];
 const wrong=[[1],[1],[2],[1],[0],[2],[2],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(quest.scenarios[1].choices[0],modulationModes.amplitude.bits.join(''));
 assert.match(quest.scenarios[2].choices[1],new RegExp(modulationModes.frequency.bits.join('')));
 const frame=quest.scenarios[5].choices[1].split(' ').map(byte=>Number.parseInt(byte,16));
 assert.deepEqual(decodeEscapedFrame(frame),framePayload);
 assert.equal(frame.length,8);
 assert.equal(framePayload.length+1,5);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,7)},{[id]:[1]}),true);
});

test('shared channel compares collision, retry and fixed scheduling decisions',()=>{
 const id='tower-shared-channel',quest=newEntrances[id];
 const answers=[[0],[1,2,0],[2],[0],[1],[2],[0,1,3]];
 const wrong=[[1],[1,0,2],[0],[2],[0],[1],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const successful=(count,p)=>count*p*(1-p)**(count-1);
 assert.equal(successful(2,0.5),0.5);
 assert.equal(successful(4,0.5),0.25);
 assert.equal(Math.round(successful(4,0.25)*100),42);
 assert.match(quest.scenarios[3].prompt,/約25％.*約42％/);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[1,2]}),true);
});

test('intermittent delivery distinguishes direct contact, simultaneous relays and delayed forwarding',()=>{
 const id='tower-intermittent-delivery',quest=newEntrances[id];
 const answers=[[2,0,1],[1],[2],[0],[1,2,0],[1],[2],[0,1,3]];
 const wrong=[[0,2,1],[0],[0],[1],[1,0,2],[0],[0],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const deliver=(trial,actions)=>actions.reduce((state,action)=>dtnStep(trial,state,action),createDtnTrial());
 const stored=deliver('gap',['b','wait']);
 assert.equal(stored.holder,'b');
 assert.equal(stored.time,2);
 assert.equal(dtnStep('gap',stored,'c').status,'delivered');
 assert.equal(deliver('choice',['wait','c']).time,2);
 assert.equal(deliver('choice',['b','wait','c']).time,3);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,4)},{[id]:[1,2]}),true);
});

test('secure paths distinguish identity checks, channel protection and authorization',()=>{
 const id='tower-secure-paths',quest=newEntrances[id];
 const answers=[[1],[0],[2],[0],[1],[2],[0,2,3],[1,2,0]];
 const wrong=[[0],[2],[0],[1],[2],[1],[0,1,3],[2,1,0]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,6,[3,2,0]),true);
 assert.equal(checkNewEntrance(id,6,[0,2]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,7)},{[id]:[1,2]}),true);
});

test('network watch distinguishes evidence, response and route authorization',()=>{
 const id='tower-network-watch',quest=newEntrances[id];
 const answers=[[0],[1],[2],[0],[1],[2],[0],[1],[0,2]];
 const wrong=[[1],[2],[0],[2],[0],[0],[2],[0],[0,1]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,8,[2,0]),true);
 assert.equal(checkNewEntrance(id,8,[0]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,8)},{[id]:[2]}),true);
});

test('network basics connect terminology, measured service and access needs',()=>{
 const id='tower-network-basics',quest=newEntrances[id];
 const answers=[[0,1,3],[1],[2],[0],[0,1,2],[1],[2],[0,2,3]];
 const wrong=[[0,1,2],[0],[0],[1],[1,2,3],[2],[0],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,4,[2,1,0]),true);
 assert.equal(checkNewEntrance(id,4,[0,1]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,4)},{[id]:[2,1]}),true);
});

test('propagation cases agree with the satellite and obstruction models',()=>{
 const id='tower-propagation-paths',quest=newEntrances[id];
 const answers=[[2],[0],[1],[2],[0],[0,1,3]];
 const wrong=[[1],[1],[0],[1],[1],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(Math.round(2*emergingResult('satellite','clear','geo').ms),477);
 assert.equal(Math.round(2*emergingResult('satellite','clear','low').ms),8);
 assert.equal(quest.scenarios[0].choices[2],'約477ミリ秒');
 for(const kind of ['millimeter','visible']){
  assert.equal(emergingResult(kind,'blocked','geo').passes,false);
  assert.equal(emergingResult(kind,'reflected','geo').passes,true);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,5)},{[id]:[0,3]}),true);
});

test('defensive review requires evidence and validation of both service paths',()=>{
 const id='tower-defensive-review',quest=newEntrances[id];
 const answers=[[0,1,3],[1],[0],[0,2],[1,2,0],[2],[0,1,3]];
 const wrong=[[0,1,2],[0],[1],[0,3],[2,0,1],[0],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 assert.equal(checkNewEntrance(id,3,[0]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,4)},{[id]:[1,2]}),true);
});

test('programmable relays distinguish local forwarding, rule updates and network isolation',()=>{
 const id='tower-programmable-relay',quest=newEntrances[id];
 const answers=[[1],[0],[2],[0,2],[1],[0],[2,0,1],[0],[1],[2]];
 const wrong=[[2],[2],[1],[0,1],[0],[1],[0,2,1],[1],[0],[1]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const before=createSdnTrial('missing');
 assert.equal(sdnSend('missing',before).outcome,'missing');
 assert.equal(sdnSend('missing',{...before,bRule:true}).outcome,'delivered');
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,6)},{[id]:[2,0]}),true);
});

test('quantum link choices agree with the teleportation and swapping models',()=>{
 const id='tower-quantum-link',quest=newEntrances[id];
 const answers=[[1],[2,1,0],[2],[0],[1,2,0],[1],[0],[0,2]];
 const wrong=[[0],[1,2,0],[0],[1],[2,1,0],[0],[1],[0,1]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const branch=teleportBranch('plus','10');
 const corrected=teleportCorrect(branch.before,false,true);
 assert.ok(corrected.every((value,i)=>Math.abs(value-teleportInputs.plus.vector[i])<1e-9));
 const swapped=swapCorrect(swapBranch('10').vector,false,true);
 const {zz,xx}=swapCorrelations(swapped);
 assert.ok(Math.abs(zz-1)<1e-9&&Math.abs(xx-1)<1e-9);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,4)},{[id]:[1,2]}),true);
});

test('Ethernet and Wi-Fi choices cover frame validation and medium access',()=>{
 const id='tower-wired-wireless',quest=newEntrances[id];
 const answers=[[2,1,3,4,0],[0],[2],[0],[1],[2],[0],[1]];
 const wrong=[[1,2,3,4,0],[2],[1],[1],[0],[0],[1],[0]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const frame=Buffer.concat([
  Buffer.from('ffffffffffff02000000000a0806','hex'),
  Buffer.from('000108000604000102000000000ac0000201000000000000c0000202','hex'),
  Buffer.alloc(18)
 ]);
 const crc32=bytes=>{
  let remainder=0xffffffff;
  for(const byte of bytes){
   remainder^=byte;
   for(let bit=0;bit<8;bit++){
    const feedback=(remainder&1)?0xedb88320:0;
    remainder=(remainder>>>1)^feedback;
   }
  }
  return (remainder^0xffffffff)>>>0;
 };
 assert.equal(frame.length+4,64);
 assert.equal(crc32(frame),0xC0018DF7);
 frame[frame.length-1]^=1;
 assert.equal(crc32(frame),0xB706BD61);
 assert.equal(validNewEntranceDrafts({}, {[id]:[2,1]}),true);
});

test('campus LAN choices agree with VLAN forwarding, tree roles and failure cases',()=>{
 const id='tower-campus-lan',quest=newEntrances[id];
 const answers=[[1],[0],[1,0,2],[2],[0],[1,2,0],[1],[2],[0,1,3]];
 const wrong=[[0],[1],[1,2,0],[1],[2],[0,2,1],[0],[0],[0,1,2]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const {table,events}=vlanRun(['toggle','ac','ba']);
 assert.deepEqual(events[1].out,[2]);
 assert.deepEqual(events[2].out,[1]);
 assert.deepEqual(table.blue,{A:1,B:2});
 assert.equal(spanningExpected(spanningCases.first.ids,spanningCases.first.mask).roles['BC:C'],'blocked');
 assert.equal(spanningExpected(spanningCases.failure.ids,spanningCases.failure.mask).roles['BC:C'],'root');
 assert.equal(campusResult('redundant','uplink'),'both');
 assert.equal(campusResult('redundant','switch'),'neither');
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,2)},{[id]:[1,0]}),true);
});

test('mobile handoff distinguishes stale registration from a Wi-Fi access point change',()=>{
 const id='tower-mobile-handoff',quest=newEntrances[id];
 const answers=[[0],[1,2,0],[2],[1],[0],[0,2],[1],[2]];
 const wrong=[[1],[2,1,0],[1],[0],[1],[0,1],[2],[0]];
 assert.equal(quest.scenarios.length,answers.length);
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false);
 }
 const moved=cellularStep('move',createCellularTrial('move'),'move');
 const missed=cellularStep('move',moved,'page');
 assert.equal(missed.missed,true);
 assert.equal(missed.delivered,false);
 const updated=['detect','register','page'].reduce((state,action)=>cellularStep('move',state,action),missed);
 assert.equal(updated.delivered,true);
 const overlap=roamingStep('overlap',createRoamingTrial('overlap'),'move');
 assert.equal(overlap.connected,'a');
 const joined=['scan','b','auth','associate'].reduce((state,action)=>roamingStep('overlap',state,action),overlap);
 assert.equal(joined.connected,'b');
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[1,2]}),true);
});
