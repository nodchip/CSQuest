import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareGameReuseLicenses} from '../src/workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareGameReuseLicenses;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["商用利用を含む。作者、ライセンスと、改変した場合はその情報を示す","この例の販売への利用は作者に別の許諾を確認する","ライセンスとは別に、適用地域の法定の例外や、権利者からの連絡の手順がある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["著作権表示と許諾文の同梱","対象となる組み合わせの条件と対応するソース、その提供方法","依存物の版、条件、配布物との組み合わせを記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional"]),false);
 assert.equal(visible(["workshop-check-the-rights-and-provenance-of-original-game-stage-assets"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareGameReuseLicenses).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries";
 const trials=[[[["run"],"決められた表示を添えて使う"],[["sale:sell","run"],"決められた表示を添えて使う"],[["rights:nonpay","run"],"有料で使う了承を確かめる"],[["rights:unknown","run"],"元の約束を探す"]],[[["run"],"必要な取り決めを添えられた"],[["tool:source","run"],"原本の案内がまだない"],[["bag:whole","run"],"必要な取り決めを添えられた"]]];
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
