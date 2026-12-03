import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMessageMarketTrials} from '../src/guide-message-market.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideMessageMarketTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0,1,2]);
 assert.deepEqual(trials.reach.run([0]).plot.rows.map(row=>row.slice(1)),[['2','1'],['3','0'],['6','3'],['6','3']]);
 assert.equal(trials.reach.run([1]).ok,false);
 assert.match(trials.network.run([1]).lines[0],/仲間を見つけやすく.*連絡を続けられます/);
 assert.match(trials.market.run([2]).lines[0],/守る費用/);
 assert.match(trials.concentration.run([0]).lines[0],/切り替える費用/);
 assert.match(trials.knowledge.run([1]).lines[0],/誘因/);
 assert.equal(trials.council.run([2]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-message-market';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-50')?.available.includes(id)??false;
 assert.equal(visible(["guide-civic-review"]),false);
 assert.equal(visible(["guide-civic-review","guide-network-access"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideMessageMarketTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('案内を組み替えると調査結果と進行が変わる',()=>{
 const id="guide-message-market";
 const expected=[
  [
   [["run"],"町でやり取りできる組 2組、ダンが連絡できる相手 1人"],
   [["groups:big","run"],"町でやり取りできる組 3組、ダンが連絡できる相手 0人"],
   [["groups:split","bridge:on","run"],"町でやり取りできる組 6組、ダンが連絡できる相手 3人"],
  ],
  [
   [["run"],"ダンの相手 1人、今週ダンが払う銅貨 2、元から使っていた青の網 選べる"],
   [["method:move","run"],"ダンの相手 3人、今週ダンが払う銅貨 4、元から使っていた青の網 二人とも移った"],
   [["method:connect","run"],"ダンの相手 3人、今週ダンが払う銅貨 3、元から使っていた青の網 選べる"],
  ],
  [
   [["run"],"広場で選べる網 3つ、坂に届けられる網 1つ、町が負担する銅貨 0"],
   [["policy:minimum","run"],"広場で選べる網 2つ、坂に届けられる網 2つ、町が負担する銅貨 0"],
   [["aid:2","run"],"広場で選べる網 3つ、坂に届けられる網 3つ、町が負担する銅貨 6"],
  ],
  [
   [["run"],"写し直す連絡先 0件、変更にかかる銅貨 2、網を選んだ後で連絡できる人数 3"],
   [["book:locked","run"],"写し直す連絡先 2件、変更にかかる銅貨 4、網を選んだ後で連絡できる人数 3"],
   [["book:kept","bridge:closed","run"],"写し直す連絡先 0件、変更にかかる銅貨 2、網を選んだ後で連絡できる人数 1"],
  ],
  [
   [["run"],"地図で直せた間違い 1か所、急ぐ旅人が読める道 1本、広告を並べた枠 6枠"],
   [["hours:2","run"],"地図で直せた間違い 2か所、急ぐ旅人が読める道 2本、広告を並べた枠 4枠"],
   [["hours:3","run"],"地図で直せた間違い 3か所、急ぐ旅人が読める道 3本、広告を並べた枠 2枠"],
  ],
  [
   [["run"],"青の網も選べるか 選べる、ダンが払う銅貨 2、町に渡せる案か 条件が残っている"],
   [["method:move","run"],"青の網も選べるか 誰も使わない、ダンが払う銅貨 4、町に渡せる案か 条件が残っている"],
   [["method:connect","run"],"青の網も選べるか 選べる、ダンが払う銅貨 3、町に渡せる案か 条件を満たした"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
