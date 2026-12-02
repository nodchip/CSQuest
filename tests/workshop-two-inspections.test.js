import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoInspectionsTrials} from '../src/workshop-two-inspections.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoInspectionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.sample.run([0]).plot.rows.map(r=>r.slice(1,3)),[['10','0'],['10','0']]);
 assert.deepEqual(trials.warnings.run([2]).plot.rows.map(r=>r.slice(1,3)),[['はい','あり'],['いいえ','なし']]);
 assert.match(trials.evidence.run([1]).plot.rows[0][1],/入力から警告の場所/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-inspections';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-flow-rounds"]),false);
 assert.equal(visible(["workshop-possible-branches"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTwoInspectionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-two-inspections";
 const trials=[[[["run"],"調べた結果 箱の指し先は札の図で調べる"],[["sheet:boxes","run"],"調べた結果 表札と控え札が同じ箱を指す場合がある"],[["focus:writes","sheet:steps","run"],"調べた結果 出発所と小屋に別々の書き込みがある"]],[[["run"],"一人分 10袋"],[["input:cancel","run"],"袋を分けずに止めた"]],[[["run"],"相手が0人でも袋を分け始める"],[["guard:fixed","run"],"相手が0人なら袋を分けない"]],[[["run"],"一人分 10袋"],[["input:cancel","run"],"袋を分けずに止めた"],[["view:plan","run"],"見取り図 相手が0人なら袋を分けない"]]];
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
