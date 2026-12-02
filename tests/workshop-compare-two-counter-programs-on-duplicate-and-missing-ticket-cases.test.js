import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareGeneratedPrograms} from '../src/workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareGeneratedPrograms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["２、２","３、２","０、０"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ境界・異常入力と期待値を使う","同じデータ量と環境で、差が安定するか測る","説明・修正箇所・依存関係を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase"]),false);
 assert.equal(visible(["workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareGeneratedPrograms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases";
 const trials=[[[["tickets:plain","run"],"係と同じ値を出した仕掛け 一と二"],[["tickets:repeat","run"],"仕掛け一 3枚分、仕掛け二 2枚分"],[["tickets:blank","run"],"係が規則で数えた値 0枚分"]],[[["size:1","tickets:repeat","run"],"仕掛け二 2枚分・7手"],[["size:20","run"],"仕掛け二 2枚分・140手"],[["tickets:blank","run"],"仕掛け一 0枚分・40手、仕掛け二 0枚分・40手"]]];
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
