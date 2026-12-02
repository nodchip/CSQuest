import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseAlgorithmsWithMaintenance} from '../src/workshop-pick-an-archive-design-the-next-keeper-can-maintain.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=chooseAlgorithmsWithMaintenance;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.needs.run([trials.needs.answer].flat()).plot.rows.map(r=>r[2]),["整列した配列","平衡探索木","名前を照合印で振り分けた帳面など"]);
 assert.deepEqual(trials.maintain.run([trials.maintain.answer].flat()).plot.rows.map(r=>r[1]),["担当者が使ったことがあり、既存のテストを再利用","少し短縮できそうだが、実装・確認・引継ぎが必要","必要な操作は、どちらも満たす予定"]);
 assert.deepEqual(trials.pattern.run([trials.pattern.answer].flat()).plot.rows.map(r=>r[1]),["元の順を残せるか","すでに並んだ区間を活用できるか","悪い場合の費用も説明できるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pick-an-archive-design-the-next-keeper-can-maintain';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-structure-and-follow-what-its-operations-change"]),false);
 assert.equal(visible(["workshop-show-how-the-archive-solves-search-sort-and-route-tasks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(chooseAlgorithmsWithMaintenance).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pick-an-archive-design-the-next-keeper-can-maintain";
 const trials=[[[["range","run"],"範囲に入った札 3、5、7"],[["insert","run"],"動かした札 3枚"],[["key","run"],"品名が合う札 7"]],[[["existing","setup","test","handoff","run"],"引き継ぎまで 5刻"],[["new","setup","test","handoff","run"],"引き継ぎまで 9刻"]],[[["ties","swap","sort","run"],"同じ番号の順 逆になった"],[["ties","insert","sort","run"],"同じ番号の順 元のまま"],[["near","sort","run"],"見比べた回数 5回"],[["reverse","sort","run"],"見比べた回数 10回"]]];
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
