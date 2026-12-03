import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reasonAboutUnknownLegacyCallers} from '../src/workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reasonAboutUnknownLegacyCallers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["知らないコピーや手動操作がある場合","本人の記録を不要に取得しない。記録しない利用もある","連絡が来ないことだけで不在と判断しない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["新しい手順と窓口の試験を整える","使う時期の違いと観察の期間を見る","代わりの手段と期限、問題が出た場合の戻し方"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk"]),false);
 assert.equal(visible(["workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reasonAboutUnknownLegacyCallers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface";
 const trials=[[[["run"],"持ち帰った写しの数は分からない"],[["source:counts","run"],"祭りの準備の日は3回"],[["source:help","run"],"相談がない人も使えているかは分からない"]],[[["run"],"新しい窓口が開ける手引き"],[["report:few","run"],"祭りを含む期間"],[["report:ready","run"],"困った時の連絡先・戻し方"]]];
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
