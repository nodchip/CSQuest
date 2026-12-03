import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeAssessmentScope} from '../src/workshop-review-authorized-assessment-records-and-retest-the-fixed-guard.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeAssessmentScope;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["許された場で、条件と修理の結果を照合","確認の許可に含まれない","現用のデータや影響に気づいたら作業を止める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["更新されず、理由と時刻を必要な範囲で記録","許可された便の時刻だけ更新できる","作業を止めて指定の担当へ連絡"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-authorized-assessment-records-and-retest-the-fixed-guard';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-confirm-the-last-ferry-seat-with-one-atomic-decision"]),false);
 assert.equal(visible(["workshop-compare-what-the-public-can-observe-when-private-status-changes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(safeAssessmentScope).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-authorized-assessment-records-and-retest-the-fixed-guard";
 const trials=[[[["run"],"頼まれた見本の中だけで確かめられる"],[["source:live","run"],"頼まれた範囲に入らない"],[["source:mixed","run"],"依頼した係に伝える"]],[[["run"],"昔の係の印で更新された所見と一致"],[["guard:repair","run"],"時刻は前の値のまま"],[["person:duty","run"],"担当便の修正を受け付けた"]]];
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
