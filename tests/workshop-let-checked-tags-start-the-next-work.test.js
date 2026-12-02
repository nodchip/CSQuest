import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reactiveCheckedTagStages} from '../src/workshop-let-checked-tags-start-the-next-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reactiveCheckedTagStages;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.listen.run([trials.listen.answer].flat()).plot.rows.map(r=>r[2]),["A・Bの両方の点検がそろう","A・Bの両方の点検がそろう","合図の後に必要な札を配る"]);
 assert.deepEqual(trials.gate.run([trials.gate.answer].flat()).plot.rows.map(r=>r[1]),["点検中","点検済み","AとBの点検後に開始"]);
 assert.deepEqual(trials.next.run([trials.next.answer].flat()).plot.rows.map(r=>r[2]),["それぞれの点検","必要な値を受け取る","すべての配達"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-checked-tags-start-the-next-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-incoming-work-within-two-open-slots"]),false);
 assert.equal(visible(["workshop-check-the-kiln-without-keeping-the-attendant-busy"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(reactiveCheckedTagStages).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-checked-tags-start-the-next-work";
 const trials=[[[["listen","north","run"],"北だけ点検を始めた"],[["south","run"],"北と南の点検が進んでいる"]],[[["tick","handoff","run"],"南だけ済んだ。北を待つ"],[["tick","handoff","run"],"両方そろい、配る係に二枚を渡した"]],[[["start","close","run"],"使いは出たが、配達はまだ残っている"],[["tick","tick","close","run"],"二枚の配達を確かめ、窓を閉めた"]]];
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
