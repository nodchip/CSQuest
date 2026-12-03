import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ImageDraftLimits} from '../src/workshop-use-an-image-generator-for-a-draft-and-check-relationships.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ImageDraftLimits;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.kind.run([trials.kind.answer].flat()).plot.rows.map(r=>r[2]),["候補の種類","指示を手掛かりに生成した新しい絵","もとの記録や、それを読める場所"]);
 assert.deepEqual(trials.compose.run([trials.compose.answer].flat()).plot.rows.map(r=>r[2]),["位置と数が違う","二つの物の位置関係が逆"]);
 assert.deepEqual(trials.publish.run([trials.publish.answer].flat()).plot.rows.map(r=>r[2]),["候補として確認して使う","実際に調べた地図を使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-an-image-generator-for-a-draft-and-check-relationships';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal"]),false);
 assert.equal(visible(["workshop-trace-a-candidate-score-and-know-what-its-explanation-proves"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ImageDraftLimits).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-use-an-image-generator-for-a-draft-and-check-relationships";
 const trials=[[[["run"],"数は注文どおりか 合わない"],[["draft:wide","run"],"左右は注文どおりか 合わない"],[["request:gate","run"],"左／右 2／1"]],[[["run"],"飾りの雰囲気を相談できる"],[["use:repair","run"],"灯りをつける前に注文と照合する"],[["draft:checked","run"],"注文に合わせて灯りをつけられる"],[["request:gate","run"],"左／右 1／2"]],[[["run"],"数と左右が注文に合った絵 1／2"],[["plan:individual","run"],"数と左右が注文に合った絵 2／2"]]];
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
