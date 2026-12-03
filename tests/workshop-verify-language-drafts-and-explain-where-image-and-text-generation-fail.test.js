import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {LanguageDraftLimits} from '../src/workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=LanguageDraftLimits;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.purpose.run([trials.purpose.answer].flat()).plot.rows.map(r=>r[2]),["大事な条件や否定を残したか","元の意味が変わっていないか","日付の根拠があるか"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[2]),["曜日の取り違えと、記録のない時刻","否定が消えた"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["通行案内や資料の要約","案内図や注文図"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-a-candidate-score-and-know-what-its-explanation-proves"]),false);
 assert.equal(visible(["workshop-use-an-image-generator-for-a-draft-and-check-relationships"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(LanguageDraftLimits).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail";
 const trials=[[[["run"],"原簿を開くまで分からない"],[["check:ledger","run"],"通れる時刻は「朝の鐘」"],[["note:cart","run"],"荷を置く日は「明日」"]],[[["run"],"門の目印が分かった"],[["card:draft","run"],"西へ出て橋に着かなかった"],[["card:proof","run"],"東から橋に着いた"]],[[["run"],"飾りの案について話せた"],[["purpose:trip","run"],"昼に着いたときには通れなかった"],[["send:proof","run"],"朝の鐘で出て橋を渡れた"]]];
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
