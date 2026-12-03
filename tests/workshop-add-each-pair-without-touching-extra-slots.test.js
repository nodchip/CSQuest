import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pairsWithoutExtraSlots} from '../src/workshop-add-each-pair-without-touching-extra-slots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairsWithoutExtraSlots;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.definition.run([trials.definition.answer].flat()).plot.rows.map(r=>r[2]),["Cの0番","同じ番号のC","順番が変わっても同じ結果"]);
 assert.deepEqual(trials.groups.run([trials.groups.answer].flat()).plot.rows.map(r=>r[1]),["10,003","128","10,112","19"]);
 assert.deepEqual(trials.values.run([trials.values.answer].flat()).plot.rows.map(r=>r[2]),["すべて一致","−228","−156","すべて元のまま"]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[2]),["配列の長さとデータの型","同じ添字を使って結果を書く","結果、書き込み範囲、次の作業で使う条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-add-each-pair-without-touching-extra-slots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-right-result-after-a-guess"]),false);
 assert.equal(visible(["workshop-measure-how-the-many-tiles-move"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(pairsWithoutExtraSlots).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-add-each-pair-without-touching-extra-slots";
 const trials=[[[["run"],"答えの列 5、6、9、10"],[["assignment:same","run"],"見本と合った札 1"]],[[["run"],"集めた組 78"],[["plan:wide","run"],"並んだ人数 10,112、足せた札 10,003、札がなかった人 109"],[["plan:guard","run"],"足せた札 10,003"]],[[["run"],"答えのない札が残った"],[["plan:wide","run"],"書き換えた空き枠 109"],[["plan:guard","run"],"見本との照合 全部合った、書き換えた空き枠 0"]],[[["deliver","order","compare","run"],"作業の進み 答えを待っている"],[["receive","compare","run"],"照らし合わせた札 10,003"]]];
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
