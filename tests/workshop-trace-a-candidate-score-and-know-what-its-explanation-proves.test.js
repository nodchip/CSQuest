import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ReviewableSupportScore} from '../src/workshop-trace-a-candidate-score-and-know-what-its-explanation-proves.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ReviewableSupportScore;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.score.run([trials.score.answer].flat()).plot.rows.map(r=>r[2]),["全員に共通","返事をまだ受け取っていない","人が別の手順で確認する"]);
 assert.deepEqual(trials.counter.run([trials.counter.answer].flat()).plot.rows.map(r=>r[2]),["なかった（0）","同じ"]);
 assert.deepEqual(trials.rely.run([trials.rely.answer].flat()).plot.rows.map(r=>r[2]),["誤りを知って使う","判断を検討できる","見直しを続ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-a-candidate-score-and-know-what-its-explanation-proves';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-prediction-target-and-measure-whose-need-was-missed"]),false);
 assert.equal(visible(["workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ReviewableSupportScore).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-a-candidate-score-and-know-what-its-explanation-proves";
 const trials=[[[["run"],"合計の点 4"],[["record:fix","run"],"合計の点 5"],[["record:rule","run"],"合計の点 3"]],[[["run"],"その家の暖炉 様子は分からない"],[["evidence:visit","run"],"焚けなかった日があると確認"],[["evidence:outcomes","run"],"実際の結果と比べる材料ができた"]],[[["run"],"届かなかった便 分からない"],[["samples:inspect","run"],"届かなかった便 1"],[["samples:cold","run"],"届かなかった家で暖炉を使えなかった日 8"]]];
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
