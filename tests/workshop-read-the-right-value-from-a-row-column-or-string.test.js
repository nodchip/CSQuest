import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {arraysMatricesAndText} from '../src/workshop-read-the-right-value-from-a-row-column-or-string.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=arraysMatricesAndText;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.types.run([trials.types.answer].flat()).plot.rows.map(r=>r[2]),["同じ添字へ数を入れる","どの名前か添字で読む","符号の単位と表示上の文字が一致しない場合"]);
 assert.deepEqual(trials.units.run([trials.units.answer].flat()).plot.rows.map(r=>r[1]),["5","4","3"]);
 assert.deepEqual(trials.flat.run([trials.flat.answer].flat()).plot.rows.map(r=>r[2]),["添字3で4","添字1で4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-right-value-from-a-row-column-or-string';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-two-guild-calculators-under-the-same-test"]),false);
 assert.equal(visible(["workshop-find-a-record-without-knowing-which-shelf-holds-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(arraysMatricesAndText).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-right-value-from-a-row-column-or-string";
 const trials=[[[["quantities","second","read","run"],"読んだ札 6"],[["names","second","read","run"],"読んだ札 布袋"]],[[["units","count","run"],"数えた結果 5つ"],[["points","count","run"],"数えた結果 4つ"],[["clusters","count","run"],"数えた結果 3つ"]],[[["rows","slot4","read","run"],"読んだ数 4"],[["columns","slot4","read","run"],"読んだ数 5"],[["slot2","read","run"],"読んだ数 4"]]];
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
