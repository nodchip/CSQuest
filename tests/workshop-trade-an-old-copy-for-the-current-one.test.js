import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {tradeOldCopyForCurrent} from '../src/workshop-trade-an-old-copy-for-the-current-one.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=tradeOldCopyForCurrent;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.copies.run([trials.copies.answer].flat()).plot.rows.map(r=>r[3]),["7","7","Aは14","14"]);
 assert.deepEqual(trials.handoff.run([trials.handoff.answer].flat()).plot.rows.map(r=>r[2]),["別の番地に置く合図と値を読む順は、合図を交わす手順でそろえる","書き終わってから送り、受信完了を確かめる","対応する同期と使用規則を確かめる"]);
 assert.deepEqual(trials.sharing.run([trials.sharing.answer].flat()).plot.rows.map(r=>r[2]),["7回","0回","最後の値は両方同じ"]);
 assert.deepEqual(trials.diagnose.run([trials.diagnose.answer].flat()).plot.rows.map(r=>r[2]),["一貫性の範囲と受渡しの同期","不可分な演算やロック","配置を変え、処理量と余分な通信を比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trade-an-old-copy-for-the-current-one';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-leave-intermediate-work-near-the-bench"]),false);
 assert.equal(visible(["workshop-keep-the-record-after-the-lamps-go-out"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(tradeOldCopyForCurrent).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trade-an-old-copy-for-the-current-one";
 const trials=[[[["read:a","run"],"直前に読んだ数 7"],[["read:b","run"],"両方に同じ写し（7）"],[["mode:silent","read:a","read:b","write:a","read:b","run"],"直前に読んだ数 7"],[["mode:notify","read:a","read:b","write:a","read:b","run"],"直前に読んだ数 14"]],[[["run"],"隣の台が読んだ数 7"],[["order:unfinished","run"],"最後に隣の棚へ届いた数 14"],[["order:agreed","run"],"隣の台が読んだ数 14"]],[[["run"],"盆を渡した回数 7"],[["layout:two","run"],"盆を渡した回数 0"]],[[["run"],"最後の合計 8"],[["order:separate","run"],"最後の合計 9"]]];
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
