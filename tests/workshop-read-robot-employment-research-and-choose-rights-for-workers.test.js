import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRobotImpacts} from '../src/workshop-read-robot-employment-research-and-choose-rights-for-workers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRobotImpacts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.study.run([trials.study.answer].flat()).plot.rows.map(r=>r[2]),["−0.77%","−0.42%"]);
 assert.deepEqual(trials.workers.run([trials.workers.answer].flat()).plot.rows.map(r=>r[2]),["働き手、職場、訓練の担当","働き手、経営側、地域の利用者","変更される人、代表者"]);
 assert.deepEqual(trials.privacy.run([trials.privacy.answer].flat()).plot.rows.map(r=>r[2]),["必要な範囲と期間に制限","使う前に説明し、停止と消去ができる","元の目的とは別に必要性や同意を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-robot-employment-research-and-choose-rights-for-workers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-carry-with-a-person-using-space-and-clear-signals"]),false);
 assert.equal(visible(["workshop-ask-before-helping-and-check-when-old-success-does-not-transfer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRobotImpacts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-robot-employment-research-and-choose-rights-for-workers";
 const trials=[[[["run"],"割合の差 -0.39ポイント"],[["what:pay","run"],"代金の変わった割合 -0.77%"],[["scope:all","run"],"代金の変わった割合 -0.42%"],[["what:jobs","run"],"割合の差 -0.2ポイント"]],[[["run"],"教わる時間が取れる人 5"],[["plan:taught","run"],"教わる時間が取れる人 8"],[["plan:pilot","run"],"仕事が変わる人 3"]],[[["run"],"必要な分だけ残す"],[["read:map","run"],"足跡から人の居場所が分かる場合がある"],[["read:portrait","run"],"通った人の姿が残る"],[["read:map","request:score","run"],"本人と確かめ直す"]]];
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
