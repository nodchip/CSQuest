import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {responsiveMapAcrossPlatforms} from '../src/workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=responsiveMapAcrossPlatforms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["閉じている門と迂回先","同じ説明と操作への入口","時計や画面幅以外の機能差も確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["案内が読めて、不要な横スクロールなしで操作できる","マウス、キーボードで意味と順序が伝わる","地図の図を出せない場合も、迂回先の文章で進める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice"]),false);
 assert.equal(visible(["workshop-choose-an-architecture-for-two-views-of-a-lantern-register"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(responsiveMapAcrossPlatforms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts";
 const trials=[[[["run"],"狭い札では文が上"],[["size:wide","run"],"文と道順を横に並べ"]],[[["run"],"東門へ向かえる"],[["copy:diagram","run"],"この札からは門が分からない"],[["picture:available","run"],"東門へ向かえる"],[["copy:plan","run"],"西門は閉鎖中です。東門へ回ってください。"]]];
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
