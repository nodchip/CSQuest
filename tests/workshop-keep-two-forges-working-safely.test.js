import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTwoForgesWorkingSafelyTrials} from '../src/workshop-keep-two-forges-working-safely.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTwoForgesWorkingSafelyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.spin.run([trials.spin.answer].flat()).plot.rows.map(r=>r[2]),["0回","1回"]);
 assert.deepEqual(trials.waiting.run([trials.waiting.answer].flat()).plot.rows.map(r=>r[0]),["スピンして待つ","待機する"]);
 assert.deepEqual(trials.reentrant.run([trials.reentrant.answer].flat()).plot.rows.map(r=>r[2]),["B","A"]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[0]),["共有する状態にどの操作が触れるか","記憶の読書きが別のコアへ伝わる順番","関数を実行中にもう一度呼んだ場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-two-forges-working-safely';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-both-ledger-increments"]),false);
 assert.equal(visible(["workshop-give-the-next-worker-a-turn"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTwoForgesWorkingSafelyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-two-forges-working-safely";
 const trials=[[[["A","B","A","B","A","B","run"],"同時に入った はい"],[["atomic","A","B","A","B","B","run"],"同時に入った いいえ"]],[[["run"],"待つ間に別の仕事 0刻"],[["mode:sleep","run"],"戸棚へ入れた時刻 2刻"],[["held:4","run"],"待つ間に別の仕事 4刻"],[["mode:spin","run"],"空きを見に来た回数 4回"]],[[["callA","callB","return","return","run"],"赤い注文 青い印"],[["local","callA","callB","return","return","run"],"赤い注文 赤い印"]],[[["pass","read","run"],"次の係が読んだ札 古い札"],[["reset","write","pass","read","run"],"次の係が読んだ札 新しい札"],[["reset","call","run"],"鐘の注文 鍵を待ったまま"],[["reset","defer","write","pass","read","run"],"鐘の注文 新しい札を読めた"]]];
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
