import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recordsAnotherShopCanRead} from '../src/workshop-pack-records-so-another-shop-can-read-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recordsAnotherShopCanRead;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.record.run([trials.record.answer].flat()).plot.rows.map(r=>r[2]),["12バイト","8バイト"]);
 assert.deepEqual(trials.array.run([trials.array.answer].flat()).plot.rows.map(r=>r[4]),["116","108"]);
 assert.deepEqual(trials.utf.run([trials.utf.answer].flat()).plot.rows.map(r=>r[3]),["706F","D83C DF31","0041 706F"]);
 assert.deepEqual(trials.share.run([trials.share.answer].flat()).plot.rows.map(r=>r[2]),["04 03 02 01","41 01","04","41 E7 81 AF"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pack-records-so-another-shop-can-read-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-a-value-without-changing-it"]),false);
 assert.equal(visible(["workshop-keep-a-message-picture-and-chime"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(recordsAnotherShopCanRead).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pack-records-so-another-shop-can-read-them";
 const trials=[[[["run"],"一件に使った枠 12"],[["order:grouped","run"],"一件に使った枠 8"]],[[["run"],"二件目で読んだ場所 116番"],[["field:mark","run"],"二件目で読んだ場所 112番"],[["order:grouped","run"],"二件目で読んだ場所 112番"],[["field:count","run"],"二件目で読んだ場所 108番"]],[[["run"],"送り札に使った印 E7 81 AF"],[["writing:long","run"],"送り札に使った印 706F"],[["name:sprout","run"],"送り札に使った印 D83C DF31"],[["writing:short","run"],"送り札に使った印 F0 9F 8C B1"],[["name:pair","run"],"送り札に使った印 41 E7 81 AF"],[["writing:long","run"],"送り札に使った印 0041 706F"]],[[["run"],"書いてある長さと届いた名前の長さが違う"],[["length:stamps","run"],"受け取り手の返事 A灯と読み取った"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
