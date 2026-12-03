import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {CouncilOversightAndEnergy} from '../src/workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CouncilOversightAndEnergy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["誤記入で外れても見直す人がいない","本人が質問でき、担当者が変更できる"]);
 assert.deepEqual(trials.oversight.run([trials.oversight.answer].flat()).plot.rows.map(r=>r[1]),["関連する能力と限界を理解し、運用を監視する","必要に応じて出力を使わない、上書き、取り消し、運用への介入や停止をする"]);
 assert.deepEqual(trials.energy.run([trials.energy.answer].flat()).plot.rows.map(r=>r[2]),["3 時間","1 時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail"]),false);
 assert.equal(visible(["workshop-use-only-the-records-needed-and-protect-the-training-data"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CouncilOversightAndEnergy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy";
 const trials=[[[["run"],"まだ確かめていない"],[["handoff:worker","run"],"係が照合した"],[["handoff:home","run"],"受け取れる時刻を選べた"]],[[["run"],"そのまま便が出た"],[["policy:edit","run"],"係が送り先を訂正した"],[["problem:unknown","run"],"止める手段がなく便が出た"],[["policy:stop","run"],"確認できるまで便を止めた"]],[[["run"],"全部で使った量 6"],[["crew:short","run"],"全部で使った量 3"],[["crew:other","run"],"全部で使った量 7"]]];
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
