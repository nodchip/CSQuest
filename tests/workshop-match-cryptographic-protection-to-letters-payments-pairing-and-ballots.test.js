import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cryptographicApplicationGoals} from '../src/workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cryptographicApplicationGoals;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正しい窓口と通信し、その間の内容を保護する","中継や保管先を経ても、設定した受取人だけが内容を読める形にする","目の前の道具と合う確認の印を照合してから信頼する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["譲渡の権限と、同じ価値を二度使っていないこと","資格と結果の確認に加え、誰がどこへ投票したかを他人に結びつけない","情報を隠して置くことと、見つかった内容を読めなくすることは別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash"]),false);
 assert.equal(visible(["workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(cryptographicApplicationGoals).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots";
 const trials=[[[["run"],"旅人から窓口までの便"],[["use:letter","run"],"手紙を作った人から、指定した受取人まで"],[["use:bind","run"],"目の前の台に書かれた印"]],[[["run"],"同じ札を使った記録"],[["use:vote","run"],"どこに入れたか"],[["use:hidden","run"],"見つかった手紙を読まれない"]]];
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
