import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parameterizedDockLookup} from '../src/workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parameterizedDockLookup;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["入力によって文の構造が変わる余地がある","先に定めた構造の、名前の位置へ一つの値を渡す","正規名も検索できなくなる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["L'anse → 1件、North Dock → 0件、行数は2のまま","問い合わせに渡す値","名前か番号か。くり返し使う二つの構造から選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data"]),false);
 assert.equal(visible(["workshop-classify-three-code-review-findings-by-their-defensive-fix"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(parameterizedDockLookup).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed";
 const trials=[[[["run"],"名札と同じ名前が見つからない"],[["method:separate","run"],"見つかった波止場 アシ'ミサキ"],[["name:north","run"],"台帳に残る波止場 2"]],[[["run"],"先に確かめる波止場 石橋の波止場"],[["sort:name","run"],"先に確かめる波止場 アシ'ミサキ"],[["name:stone","run"],"同じ名前の件数 1"]]];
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
