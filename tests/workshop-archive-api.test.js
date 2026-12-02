import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopArchiveApiTrials} from '../src/workshop-archive-api.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopArchiveApiTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.retry.run([0]).plot.rows.map(r=>r.slice(1)),[['201','1','橋'],['200','1','橋']]);
 assert.deepEqual(trials.verification.run([2]).plot.rows,[['L1','200','橋'],['L2','404','記録なし']]);
 assert.match(trials.automate.run([1]).plot.rows[2][2],/応答の状態/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-archive-api';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ordered-memory"]),false);
 assert.equal(visible(["workshop-joined-batches"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopArchiveApiTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-archive-api";
 const trials=[[[["verify","run"],"橋便の控え 記録なし"],[["source","run"],"橋便は橋へ、森便は森へ"],[["copy","verify","run"],"橋便の控え 橋"]],[[["copy","run"],"受け付けの返事 新しく控えを作った"],[["copy","run"],"台帳の記録 1件、橋便の届け先 橋、受け付けの返事 同じ欄へ書き直した"]],[[["bridge","run"],"橋便の届け先 橋"],[["forest","run"],"森便の届け先 記録なし"],[["copy","forest","run"],"森便の届け先 森"]],[[["find","source","copy","check","test","run"],"写した内容の照合 まだ照合できない"],[["reset","source","find","copy","check","closed","test","run"],"台帳に残った便 橋便"],[["open","test","run"],"写した内容の照合 届け先は森"]]];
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
