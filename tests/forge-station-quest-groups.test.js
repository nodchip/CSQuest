import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';
test('鍛冶街と駅の依頼は重複せず未開放も全達成の判定に含める',()=>{
 for(const [region,count] of [['forge',67],['station',30]]){
  const groups=forgeStationQuestGroups(region,[],false),all=groups.flatMap(g=>g.quests);
  assert.equal(all.length,count);assert.equal(new Set(all).size,count);
  const local=groups.filter(g=>g.local).flatMap(g=>g.quests);
  assert.equal(forgeStationQuestGroups(region,local,false).every(g=>g.complete),false);
  assert.ok(forgeStationQuestGroups(region,all,true).every(g=>g.complete));
 }
});
test('追加の相談は対応する二件を終えてから開く',()=>{
 for(const [region,id,needs] of [
  ['forge','forge-flashshelves-combined',['forge-flashshelves-update','forge-flashshelves-collect']],
  ['forge','forge-forktales-life',['forge-forktales-private','forge-forktales-offset']],
  ['forge','forge-dmagems-compare',['forge-dmagems-cpu','forge-dmagems-dma']],
  ['forge','forge-lampneg-counter',['forge-lampneg-and','forge-lampneg-or']],
  ['forge','forge-carrysigns-compare',['forge-carrysigns-signed','forge-carrysigns-unsigned']],
  ['forge','forge-cacheways-compare',['forge-cacheways-direct','forge-cacheways-two']],
  ['forge','forge-sharingshelves-compare',['forge-sharingshelves-packed','forge-sharingshelves-separate']],
  ['forge','forge-instructionhazard-forward',['forge-instructionhazard-unsafe','forge-instructionhazard-stall']],
  ['forge','forge-signedlamps-limit',['forge-signedlamps-minus','forge-signedlamps-zero']],
  ['forge','forge-writepolicy-compare',['forge-writepolicy-through','forge-writepolicy-back']],
  ['forge','forge-cache-mapping',['forge-cache-temporal','forge-cache-spatial']],
  ['forge','forge-cpu-data',['forge-cpu-basic','forge-cpu-branch']],
  ['forge','forge-switch-compare',['forge-switch-raw','forge-switch-filter']],
  ['forge','forge-io-compare',['forge-io-poll','forge-io-interrupt']],
  ['forge','forge-objects-interaction',['forge-objects-identity','forge-objects-encapsulation']],
  ['forge','forge-roundstone-compare',['forge-roundstone-even','forge-roundstone-odd']],
  ['forge','forge-integer-addition',['forge-integer-unsigned','forge-integer-reading']],
  ['station','station-tlbjourney-tagged',['station-tlbjourney-unsafe','station-tlbjourney-flush']],
  ['station','station-ringparcel-compare',['station-ringparcel-wrap','station-ringparcel-full']],
  ['station','station-heap-remove',['station-heap-queue','station-heap-insert']],
  ['station','station-cowpages-compare',['station-cowpages-shared','station-cowpages-cow']],
  ['station','station-spacefit-compare',['station-spacefit-first','station-spacefit-best']],
  ['station','station-agingwork-compare',['station-agingwork-fixed','station-agingwork-aging']],
  ['station','station-replacement-compare',['station-replacement-fifo','station-replacement-lru']],
  ['station','station-os-access',['station-os-queue','station-os-storage']]]){
  const available=done=>forgeStationQuestGroups(region,done,true).flatMap(g=>g.available).includes(id);
  assert.equal(available([needs[0]]),false,id);assert.equal(available(needs),true,id);
 }
});
test('炉のスケジューリング教材は追加の依頼が開いた後に受けられる',()=>{
 const available=endgame=>forgeStationQuestGroups('forge',[],endgame)
  .find(group=>group.id==='cpu').available.includes('forge-scheduler-policies');
 assert.equal(available(false),false);
 assert.equal(available(true),true);
});
test('二つの炉の依頼は、最初のスケジューリング依頼から続けて受けられる',()=>{
 const available=(done,endgame)=>forgeStationQuestGroups('forge',done,endgame)
  .find(group=>group.id==='cpu').available.includes('forge-smp-scheduling');
 assert.equal(available([],true),false);
 assert.equal(available(['forge-scheduler-policies'],false),false);
 assert.equal(available(['forge-scheduler-policies'],true),true);
});
test('仕事の再開と二つの炉は、片方を達成していないセーブでも選べる',()=>{
 const available=(done,endgame)=>forgeStationQuestGroups('forge',done,endgame)
  .find(group=>group.id==='cpu').available;
 assert.ok(!available([],true).includes('forge-task-contexts'));
 const baseline=['forge-scheduler-policies'];
 for(const id of ['forge-task-contexts','forge-smp-scheduling'])assert.ok(available(baseline,true).includes(id));
});
test('記憶の箱は中断と再開の達成から続けて調べられる',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-memory-layout');
 assert.equal(available(['forge-scheduler-policies','forge-smp-scheduling']),false);
 assert.equal(available(['forge-task-contexts']),true);
});
test('リンクと読込みは記憶の箱の達成後に開く',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-link-and-load');
 assert.equal(available(['forge-task-contexts']),false);
 assert.equal(available(['forge-memory-layout']),true);
});
test('別々の作業場への伝達は、仕事を中断・再開する依頼から続けられる',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-process-communication');
 assert.equal(available(['forge-scheduler-policies']),false);
 assert.equal(available(['forge-task-contexts']),true);
});
test('周期と消費の相談は、一つの炉の順番を学んだセーブで開く',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-realtime-energy');
 assert.equal(available([]),false);
 assert.equal(available(['forge-scheduler-policies']),true);
});
test('灯り炉の復旧は、期限と消費の依頼を達成した後に開く',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-realtime-recovery');
 assert.equal(available(['forge-scheduler-policies']),false);
 assert.equal(available(['forge-realtime-energy']),true);
});
test('道具と作業台の相談は、炉の順番を学んだセーブで開く',()=>{
 const available=done=>forgeStationQuestGroups('forge',done,true)
  .find(group=>group.id==='cpu').available.includes('forge-cooperative-queues');
 assert.equal(available([]),false);
 assert.equal(available(['forge-scheduler-policies']),true);
});
