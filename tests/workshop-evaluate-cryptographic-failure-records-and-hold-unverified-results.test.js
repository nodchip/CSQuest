import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cryptographicThreatReview} from '../src/workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cryptographicThreatReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["他の人が、選んだ既知の文章の署名を見られる場合がある","適切な前提の下で、許可されていない別の文章の署名は認められない","受け付ける文と署名する目的を決め、結果と履歴を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["８分の１","１×７／８×６／８＝42／64","１−42／64＝22／64"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["秘密の値に応じた違いを減らす実装を選び、対象の環境で確認","結果を再検証し、保護条件が不明なら渡さない","用途に合い、考慮した脅威と評価の範囲が分かる方式と実装を使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret"]),false);
 assert.equal(visible(["workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(cryptographicThreatReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results";
 const trials=[[[["run"],"用途と依頼を照らし合わせて受け取る"],[["letter:changed","run"],"受付を止めて調べる"]],[[["run"],"同じ印が含まれる組 8通り"],[["count:three","run"],"同じ印が含まれる組 176通り"]],[[["run"],"用途と検査の控え"],[["report:time","run"],"同じ条件で点検"],[["report:part","run"],"結果が確認できるまで手紙を渡さない"]]];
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
