import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSendTheSameOrderWithoutDoublingItTrials} from '../src/workshop-send-the-same-order-without-doubling-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSendTheSameOrderWithoutDoublingItTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.types.run([trials.types.answer].flat()).plot.rows.map(r=>r[0]),["空間の冗長性","時間の冗長性","両方を使う"]);
 assert.deepEqual(trials.once.run([trials.once.answer].flat()).plot.rows.map(r=>r[2]),["6","6","6"]);
 assert.deepEqual(trials.mechanisms.run([trials.mechanisms.answer].flat()).plot.rows.map(r=>r[0]),["CPU上の処理が止まる","一時の通信が切れる","同じ機械で複数の記録が失われる"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[0]),["別の装置へ毎回複製する","必要なときにやり直す","定期的に状態を保存する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-the-same-order-without-doubling-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-harbor-lights-available"]),false);
 assert.equal(visible(["workshop-rebuild-one-missing-shelf"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSendTheSameOrderWithoutDoublingItTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-the-same-order-without-doubling-it";
 const trials=[[[["run"],"注文が届いたか 届いた"],[["fault:locker","run"],"注文が届いたか 届かなかった"],[["plan:other","run"],"注文が届いたか 届いた"]],[[["send","lose","run"],"送り手に届いた返事 まだ届いていない、台帳の数 6"],[["retry","run"],"送り手に届いた返事 同じ注文は記録済み、台帳の数 6"],[["alter","run"],"送り手に届いた返事 同じ番号でも中身が違う、台帳の数 6"]],[[["run"],"仕事の返事 返事が届いた"],[["fault:stalled","plan:restart","run"],"仕事の返事 止まった係だけ再開した"],[["fault:lost","plan:backup","run"],"仕事の返事 控えの時点から再開した"]],[[["run"],"再開時に読めた数 8"],[["plan:retry","run"],"再開時に読めた数 読めない"],[["plan:backup","run"],"再開時に読めた数 6"]]];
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
