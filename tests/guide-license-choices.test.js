import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLicenseChoicesTrials} from '../src/guide-license-choices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLicenseChoicesTrials;
 assert.equal(trials.purpose.run([0]).plot.rows.length,4);
 assert.equal(trials.apache.run([0]).ok,false);
 assert.equal(trials.files.run([0]).ok,false);
 assert.equal(trials.copyleft.run([1]).ok,false);
 assert.equal(trials.pictures.run([2]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-license-choices';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-42')?.available.includes(id)??false;
 assert.equal(visible(["guide-rights-exhibit"]),false);
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideLicenseChoicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-license-choices";
 const trials=[[[["run"],"同じ約束を守って作業できる"],[["purpose:patent","run"],"発明の許しが分からない"],[["guild:bridge","run"],"発明の許しの範囲"],[["guild:river","purpose:reuse","run"],"書き替えられる形"],[["guild:hill","run"],"対応する巻物と約束"]],[[["run"],"改めた所と元の知らせがない"],[["bundle:repair","run"],"元から入っていた知らせがない"],[["bundle:all","run"],"必要な札がそろった"],[["part:other","run"],"別の工房の許しが要る"]],[[["run"],"どこをどう直すか読めない"],[["copy:scope","run"],"直せる巻物も受け取れる"],[["copy:together","run"],"庭の作者に尋ねず"]],[[["run"],"渡す道具の版に合う巻物が必要"],[["version:current","run"],"渡す方も受け取る方も同じ版"],[["deliver:here","version:prior","run"],"箱を配る時の約束は生じない"]],[[["run"],"一緒に使う条件と合わない"],[["edition:three","run"],"許していない"],[["notice:later","run"],"両方の札で確認できた"]],[[["run"],"絵の作者と約束の表示を足す"],[["credit:shown","run"],"絵の作者の約束を添えて渡せる"],[["picture:free","run"],"このままでは売る地図に使えない"],[["market:gift","run"],"絵の作者の約束を添えて渡せる"]],[[["run"],"どの人の絵か分からない"],[["inventory:parts","run"],"元の絵と変えた所は分からない"],[["inventory:complete","scroll:source","run"],"今回の版を直す巻物もある"]]];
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
