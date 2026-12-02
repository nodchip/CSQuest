import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopJoinedBatchesTrials} from '../src/workshop-joined-batches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopJoinedBatchesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.fork.run([1]).plot.rows.at(-1).slice(1),['30','174','204']);
 assert.deepEqual(trials.parallel.run([0]).plot.rows.map(r=>r[3]),['30','174']);
 assert.deepEqual(trials.unroll.run([2]).plot.rows,[['8','204','4','0','204'],['7','140','3','1','140'],['0','0','0','0','0']]);
 assert.deepEqual(trials.operator.run([1]).plot.rows.map(r=>r.slice(1)),[['204','204','同じ'],['-144','144','違う']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-joined-batches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-guarded-tray"]),false);
 assert.equal(visible(["workshop-ordered-memory"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopJoinedBatchesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-joined-batches";
 const trials=[[[["start","left","join","run"],"全体の広さ 控えが足りない"],[["right","join","run"],"全体の広さ 204"]],[[["measure","run"],"二人の控えの合計 60"],[["split","measure","run"],"二人の控えの合計 204"]],[[["test","run"],"求めた広さ 204"],[["odd","drop","test","run"],"求めた広さ 91"],[["keep","test","run"],"求めた広さ 140"],[["empty","test","run"],"求めた広さ 0"]],[[["add","run"],"計算した数 204"],[["right","add","run"],"計算した数 204"],[["subtract","run"],"計算した数 144"],[["left","subtract","run"],"計算した数 -144"]]];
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
