import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyCollectionEffectsTrials} from '../src/valley-collection-effects.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyCollectionEffectsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[0,1,2],[0,2,3],[0,1,3]]);
 for(const key of ['social','legal','caseStudy']){
  const trial=trials[key];
  assert.equal(trial.run([...trial.answer].reverse()).ok,true);
  assert.equal(trial.run([0,1,2,3]).ok,false);
  assert.equal(trial.run(trial.answer.slice(1)).ok,false);
 }
 assert.deepEqual(trials.legal.run([0,2,3]).plot.rows.map(row=>row[0]),['透明性','目的の限定','データ最小化']);
 assert.deepEqual(trials.caseStudy.run([0,1,3]).plot.rows.map(row=>row[0]),['回答者の識別','友人への広がり','用途の変化']);
 assert.match(trials.caseStudy.run([2]).lines[0],/選挙結果の変化はこの資料から確定しない/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-collection-effects';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='record-responsibility')?.available.includes(id)??false;
 assert.equal(visible(["valley-safe-summary"]),false);
 assert.equal(visible(["valley-custody-agreement"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyCollectionEffectsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="valley-collection-effects";
 const trials=[[[["run"],"集まった荷の数 7"],[["scope:both","run"],"集まった荷の数 13"],[["record:total","run"],"名前の札は持ち寄らない"]],[[["run"],"名前の札がないため呼ばれない"],[["method:open","run"],"話を持って来られる"],[["record:topic","run"],"相談した人を示す名前は残らない"]],[[["share:check","run"],"配達に必要な住所を係が読む"],[["task:ads","share:give","run"],"別の案内にそのまま使われた"],[["share:check","run"],"知らせに使える理由と本人への案内を確かめる"]],[[["run"],"本人に結びつく札が残っていた"],[["record:friends","run"],"知り合いの控えから名前が渡っていた"],[["record:use","run"],"誰に呼びかけるかを決めた"],[["record:result","run"],"票を変えたか、控えからは分からない"]]];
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
