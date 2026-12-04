import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {privateComputationAndSharing} from '../src/workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=privateComputationAndSharing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["受取人に選んだ値だけ渡し、送信側にどれを選んだか明かさない条件を設ける","各自の入力を他の参加者へそのまま知らせず、合意した計算結果だけを得る","合計そのもの、参加者の協力、利用の条件にも情報が含まれる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["位置1で値7","位置2で値10","位置3で値2。10＋3の法11の余り"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["検証できる比較値を使って内容を照合する。復号の鍵がある仕組みではない","傾きと切片が複数あり、元の数を一つに決められない","別々に保管し、有効な二枚をそろえた人だけが復元する形にできる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature"]),false);
 assert.equal(visible(["workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(privateComputationAndSharing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares";
 const trials=[[[["run"],"他の人の控えも見えている"],[["share:result","run"],"渡した係に選んだ品を知らせない"],[["job:sum","run"],"受け取るもの 12個"],[["share:known","run"],"合計12と自分の5から、相手の7が分かる"]],[[["run"],"位置0としてあり得る数の個数 11"],[["read:pair","run"],"位置0の数と、一つ進むごとの数 4と3"],[["read:other","run"],"位置0の数と、一つ進むごとの数 4と3"]],[[["run"],"元の数を戻す札はない"],[["tool:single","run"],"位置0にあり得る数は 11個"],[["tool:pair","run"],"位置0の数 4を読み戻せた"]]];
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
