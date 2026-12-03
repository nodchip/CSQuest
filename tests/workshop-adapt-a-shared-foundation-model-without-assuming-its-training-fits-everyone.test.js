import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {SharedFoundationModels} from '../src/workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SharedFoundationModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[2]),["意味を保つか","答えが示した資料に合うか","学習に使わない札で確かめる"]);
 assert.deepEqual(trials.scale.run([trials.scale.answer].flat()).plot.rows.map(r=>r[2]),["対象の言葉や人ごとに確認","共通部分と用途別の結果を比較","計算と権利の条件を調べる"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["参照の日付と回答を確認","試験分を分けて評価","余分な処理がないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-condition-image-generation-on-the-words-that-matter-at-a-location"]),false);
 assert.equal(visible(["workshop-follow-local-and-global-attention-while-generating-a-long-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SharedFoundationModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone";
 const trials=[[[["run"],"注文に合った札 0／2"],[["guide:task","run"],"注文に合った札 2／2"],[["job:sort","run"],"道の棚、荷の棚"],[["guide:none","run"],"保留の棚"]],[[["run"],"時刻は不明"],[["job:sort","run"],"保留の棚"],[["guide:more","run"],"道の棚"],[["job:note","run"],"朝の鐘に橋が開く"]],[[["run"],"台の数 2"],[["plan:same","run"],"台の数 1"],[["plan:check","run"],"両方の仕事で試した"]]];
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
