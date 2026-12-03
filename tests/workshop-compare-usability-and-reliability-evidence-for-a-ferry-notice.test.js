import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {usabilityAndReliabilityEvidence} from '../src/workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=usabilityAndReliabilityEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["初めて案内を使い、次の船を見つける","成功、かかった時間、助けの有無","５人中３人が助けなしで完了"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["4回中4回取得できた","4回中3回だけ予約が表示","失われた時刻・動作と再現条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need"]),false);
 assert.equal(visible(["workshop-keep-regression-checks-readable-while-the-gate-rules-change"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(usabilityAndReliabilityEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice";
 const trials=[[[["run"],"助けなしで舟を見つけた人数 3人 / 5人"],[["notice:new","run"],"助けなしで舟を見つけた人数 4人 / 5人"]],[[["run"],"受付を表示できた数 4件 / 4件"],[["exit:broken","run"],"受付を表示できた数 3件 / 4件"]]];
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
