import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopStampedRoutesTrials} from '../src/workshop-stamped-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopStampedRoutesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.cut.run([2]).plot.rows.map(r=>r.slice(1)),[['橋 → 森 → 門','森、門'],['橋 → 森','森'],['橋','なし']]);
 assert.equal(trials.build.run([0]).plot.rows[1][1],'road(fork, X), signed(X), !');
 assert.deepEqual(trials.worlds.run([1]).plot.rows.filter(r=>['橋','丘'].includes(r[0])).map(r=>r.slice(1)),[['なし','ある','印なしと扱う','閉鎖を確認'],['なし','なし','印なしと扱う','不明']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-stamped-routes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-step-clauses"]),false);
 assert.equal(visible(["workshop-copper-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopStampedRoutesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-stamped-routes";
 const trials=[[[["next","run"],"橋 印なし"],[["next","run"],"印の見つかった道 森"],[["next","run"],"印の見つかった道 森、門"]],[[["pick","stop","look","test","run"],"見つかった道 なし"],[["reset","pick","look","stop","test","run"],"見つかった道 森"]],[[["none","run"],"見つかった道 森、門"],[["late","run"],"調べた道 橋 → 森"],[["early","run"],"見つかった道 なし"]],[[["ledger","run"],"帳面に印がない"],[["field","run"],"現地で通れるかは分からない"],[["bridge","field","run"],"閉鎖の知らせがある"]]];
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
