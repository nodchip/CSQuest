import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {CouncilTrainingDataPrivacy} from '../src/workshop-use-only-the-records-needed-and-protect-the-training-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CouncilTrainingDataPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.purpose.run([trials.purpose.answer].flat()).plot.rows.map(r=>r[2]),["集めた数にまとめる","学習や共有の対象から外す","本人が分かる形で示す"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["元の記録を読まなくてよいか","個人に結びつく値が現れないか","用途、閲覧と保管の期間"]);
 assert.deepEqual(trials.timing.run([trials.timing.answer].flat()).plot.rows.map(r=>r[2]),["複製や派生資料が残っていないか","元の資料の削除だけでは重みの影響も消えるかは分からない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-only-the-records-needed-and-protect-the-training-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-an-image-generator-for-a-draft-and-check-relationships"]),false);
 assert.equal(visible(["workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CouncilTrainingDataPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-use-only-the-records-needed-and-protect-the-training-data";
 const trials=[[[["run"],"この仕事には要らない頁 2"],[["fields:path","run"],"この仕事には要らない頁 0"],[["fields:houses","run"],"曲がる場所が分からない"]],[[["run"],"以前の控えにあった名前が見える"],[["review:verify","run"],"係が止めた"],[["copy:new","run"],"名前は広間から見えない"]],[[["run"],"保管庫を担当だけが開ける"],[["source:derived","run"],"以前の控えに余分な頁が残る"],[["source:both","policy:replace","run"],"広間には道案内の頁だけが残る"]]];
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
