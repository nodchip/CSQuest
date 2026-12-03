import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {implementChangesAcrossAnExistingRepository} from '../src/workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=implementChangesAcrossAnExistingRepository;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["引き継ぐ記録や接続の約束があるか確認","古いデータでの動作を先に試す","担当と小さい範囲で試し、戻せるようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["代表の表示と古い記録の試験を残す","時刻の表示を追加し、以前の記録には分かる範囲を示す","新旧の記録、呼び出した側、読み替えの方法を調べ、変更をまとめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges"]),false);
 assert.equal(visible(["workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(implementChangesAcrossAnExistingRepository).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records";
 const trials=[[[["run"],"できたことを確かめる条件"],[["place:one","run"],"去年の控えでも、いつもの案内"],[["place:shared","run"],"元へ戻せるようにする"]],[[["run"],"案内を開けなかった"],[["style:safe","run"],"控えに記録がない"],[["record:new","run"],"案内に載った出航の時刻 11時"]]];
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
