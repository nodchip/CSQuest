import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckTheMemoryBeforeTheNextErrorTrials} from '../src/workshop-check-the-memory-before-the-next-error.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckTheMemoryBeforeTheNextErrorTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.codes.run([trials.codes.answer].flat()).plot.rows.map(r=>r[0]),["一つの偶数パリティ","一ビット訂正・二ビット検出のECC","検査用の模様を書いて読み直す"]);
 assert.deepEqual(trials.patrol.run([trials.patrol.answer].flat()).plot.rows.map(r=>r[2]),["止める","正しい値を渡す","止める"]);
 assert.deepEqual(trials.diagnosis.run([trials.diagnosis.answer].flat()).plot.rows.map(r=>r[0]),["普段使う記憶に訂正できる誤りが出た","訂正できない誤りが出た","管理された状態でRAMを試験する"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[0]),["一回だけ訂正できた","同じ場所で訂正が繰り返された","値を訂正できず、使う仕事に影響した"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-memory-before-the-next-error';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rebuild-one-missing-shelf"]),false);
 assert.equal(visible(["workshop-send-the-same-order-without-doubling-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckTheMemoryBeforeTheNextErrorTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-memory-before-the-next-error";
 const trials=[[[["run"],"使える判断 変化を見つけたが位置不明"],[["method:secded","run"],"使える判断 一つの印を戻せる"],[["error:two","run"],"使える判断 二つ変わり、元には戻せない"],[["method:parity","run"],"使える判断 この確認札では変化に気づけない"]],[[["flip3","flip5","read","run"],"使う人への答え 渡せない"],[["case:patrol","flip3","scrub","flip5","read","run"],"使う人への答え 正しい記録を渡した"],[["case:burst","flip3","flip5","scrub","read","run"],"使う人への答え 渡せない"]],[[["run"],"調べた結果 作業中の印には触れなかった"],[["place:spare","run"],"調べた結果 三番目の印が戻らなかった"]],[[["run"],"今の棚の扱い 点検記録を残した"],[["state:repeat","run"],"今の棚の扱い 仕事を別の棚へ移した"],[["state:blocked","run"],"今の棚の扱い その値を渡さず、控えを開いた"]]];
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
